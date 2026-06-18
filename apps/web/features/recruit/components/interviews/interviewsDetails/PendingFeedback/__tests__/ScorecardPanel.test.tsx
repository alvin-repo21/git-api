/// <reference types="@testing-library/jest-dom" />
/**
 * PE-67 — Integration tests: ScorecardPanel
 *
 * Covers:
 *  - Conditional rendering (open flag, null interview)
 *  - Header metadata display
 *  - Criteria rendered from SCORECARD_TEMPLATES for the interview type
 *  - Recommendation selection + submit button disabled state
 *  - Successful submit: correct payload to POST /interviews/{id}/scorecard,
 *    success toast, onSubmitted callback, panel close
 *  - Failed submit: error toast shown, no callbacks called
 *  - Optional notes included in payload
 *  - Submitting state: spinner label + button disabled
 *  - Cancel button calls onClose
 *  - Suggested questions accordion toggle
 *  - isPrivate checkbox renders unchecked by default
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ScorecardPanel from '../ScorecardPanel';

// ── vi.hoisted — values available inside vi.mock factories ─────────────────
const mockSubmitScorecard = vi.hoisted(() => vi.fn());
const mockAddToast = vi.hoisted(() => vi.fn());

// ── Module mocks ───────────────────────────────────────────────────────────
vi.mock('@/features/recruit/api/interviews', () => ({
  submitScorecard: mockSubmitScorecard,
}));

vi.mock('@/features/recruit/stores/uiStore', () => ({
  useUiStore: vi.fn((selector: (s: { addToast: typeof mockAddToast }) => unknown) =>
    selector({ addToast: mockAddToast }),
  ),
}));

vi.mock('@/features/recruit/stores/authStore', () => ({
  useAuthStore: vi.fn((selector: (s: { activeTenantId: string }) => unknown) =>
    selector({ activeTenantId: 'tenant-001' }),
  ),
}));

// Relative path resolves from this test file up one level to interviewUtils
vi.mock('../interviewUtils', () => ({
  formatInterviewDate: () => 'Today',
  formatInterviewTime: () => '10:00',
  INTERVIEW_TYPE_LABELS: {
    phone: 'Phone',
    video: 'Video',
    in_person: 'In-Person',
    panel: 'Panel',
    technical: 'Technical',
    assessment: 'Assessment',
  },
}));

// ── Fixtures ───────────────────────────────────────────────────────────────
interface InterviewFixture {
  id: string;
  title: string;
  interview_type: string;
  scheduled_at: string;
  applicants: { first_name: string; last_name: string } | null;
}

const PHONE_INTERVIEW: InterviewFixture = {
  id: 'iv-001',
  title: 'Phone Screen',
  interview_type: 'phone',
  scheduled_at: '2026-04-20T10:00:00Z',
  applicants: { first_name: 'Jane', last_name: 'Doe' },
};

const TECHNICAL_INTERVIEW: InterviewFixture = {
  id: 'iv-002',
  title: 'Technical Round',
  interview_type: 'technical',
  scheduled_at: '2026-04-21T14:00:00Z',
  applicants: { first_name: 'John', last_name: 'Smith' },
};

// ── Helpers ────────────────────────────────────────────────────────────────
type Interview = InterviewFixture | null;

interface RenderOptions {
  open?: boolean;
  interview?: Interview;
  onClose?: () => void;
  onSubmitted?: (id: string) => void;
}

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
}

function renderPanel(opts: RenderOptions = {}) {
  const { open = true, interview = PHONE_INTERVIEW, onClose = vi.fn(), onSubmitted } = opts;
  return render(
    <QueryClientProvider client={makeQueryClient()}>
      <ScorecardPanel
        open={open}
        onClose={onClose}
        interview={interview}
        {...(onSubmitted !== undefined ? { onSubmitted } : {})}
      />
    </QueryClientProvider>,
  );
}

const PHONE_REQUIRED_CRITERIA = ['Communication', 'Culture Fit', 'Role Understanding'];

// PE-377: required template criteria must each carry a star rating before the
// panel will submit. Most submit-path tests use the default PHONE interview, so
// rate all three required PHONE criteria to clear the guard.
async function rateRequired(
  user: ReturnType<typeof userEvent.setup>,
  labels: string[] = PHONE_REQUIRED_CRITERIA,
  stars = 4,
) {
  for (const label of labels) {
    await user.click(screen.getByRole('button', { name: `${label} ${stars} stars` }));
  }
}

beforeEach(() => {
  vi.clearAllMocks();
  mockSubmitScorecard.mockResolvedValue(undefined);
});

// ── Conditional rendering ─────────────────────────────────────────────────
describe('Conditional rendering', () => {
  it('renders nothing when open is false', () => {
    renderPanel({ open: false });
    expect(screen.queryByText('Submit Scorecard')).not.toBeInTheDocument();
  });

  it('renders nothing when interview is null', () => {
    renderPanel({ interview: null });
    expect(screen.queryByText('Submit Scorecard')).not.toBeInTheDocument();
  });

  it('renders the panel when open and interview are both provided', () => {
    renderPanel();
    // 'Submit Scorecard' appears in both the panel heading and the submit button
    expect(screen.getAllByText('Submit Scorecard')).toHaveLength(2);
  });
});

// ── Header ────────────────────────────────────────────────────────────────
describe('Header', () => {
  it('shows candidate full name, interview title, and formatted date/time', () => {
    renderPanel();
    expect(screen.getByText(/Jane Doe/)).toBeInTheDocument();
    expect(screen.getByText(/Phone Screen/)).toBeInTheDocument();
    expect(screen.getByText(/Today/)).toBeInTheDocument();
    expect(screen.getByText(/10:00/)).toBeInTheDocument();
  });

  it('falls back to "Unknown" when applicants is null', () => {
    renderPanel({ interview: { ...PHONE_INTERVIEW, applicants: null } });
    expect(screen.getByText(/Unknown/)).toBeInTheDocument();
  });
});

// ── Criteria ──────────────────────────────────────────────────────────────
describe('Scorecard criteria from SCORECARD_TEMPLATES', () => {
  it('renders all three PHONE criteria', () => {
    renderPanel({ interview: PHONE_INTERVIEW });
    expect(screen.getByText('Communication')).toBeInTheDocument();
    expect(screen.getByText('Culture Fit')).toBeInTheDocument();
    expect(screen.getByText('Role Understanding')).toBeInTheDocument();
  });

  it('renders all four TECHNICAL criteria including the optional Code Quality', () => {
    renderPanel({ interview: TECHNICAL_INTERVIEW });
    expect(screen.getByText('Problem Solving')).toBeInTheDocument();
    expect(screen.getByText('Technical Skills')).toBeInTheDocument();
    expect(screen.getByText('Code Quality')).toBeInTheDocument();
    expect(screen.getByText('Communication')).toBeInTheDocument();
  });

  it('displays criterion weights as percentage badges', () => {
    renderPanel({ interview: PHONE_INTERVIEW });
    // Communication is 40% for PHONE interviews
    expect(screen.getByText('40%')).toBeInTheDocument();
  });

  it('shows "0 / 5" overall rating before any criteria are scored', () => {
    renderPanel();
    expect(screen.getByText('0 / 5')).toBeInTheDocument();
  });
});

// ── Recommendation ────────────────────────────────────────────────────────
describe('Recommendation selection', () => {
  it('disables the Submit button when no recommendation is selected', () => {
    renderPanel();
    expect(screen.getByRole('button', { name: /submit scorecard/i })).toBeDisabled();
  });

  it('enables the Submit button once a recommendation is chosen', async () => {
    const user = userEvent.setup();
    renderPanel();

    await user.click(screen.getByRole('button', { name: 'Hire' }));

    expect(screen.getByRole('button', { name: /submit scorecard/i })).toBeEnabled();
  });

  it('allows switching recommendation before submitting', async () => {
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: 'No Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockSubmitScorecard).toHaveBeenCalledWith(
        'tenant-001',
        'iv-001',
        expect.objectContaining({ recommendation: 'NO_HIRE' }),
      );
    });
  });
});

// ── Submit ────────────────────────────────────────────────────────────────
describe('Submit scorecard — POST /interviews/{id}/scorecard', () => {
  it('calls submitScorecard with tenantId, interviewId, overallRating and recommendation', async () => {
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user); // 4 stars on each required PHONE criterion → weighted avg 4
    await user.click(screen.getByRole('button', { name: 'Strong Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockSubmitScorecard).toHaveBeenCalledWith('tenant-001', 'iv-001', {
        overallRating: 4,
        recommendation: 'STRONG_HIRE',
        sections: {
          communication: { rating: 4 },
          culture_fit: { rating: 4 },
          role_understanding: { rating: 4 },
        },
        // notes omitted — textarea empty
      });
    });
  });

  it('includes notes in the payload when the textarea is filled', async () => {
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.type(screen.getByPlaceholderText(/overall impression/i), 'Very strong communicator');
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockSubmitScorecard).toHaveBeenCalledWith(
        'tenant-001',
        'iv-001',
        expect.objectContaining({ notes: 'Very strong communicator' }),
      );
    });
  });

  it('omits notes from the payload when the textarea is blank', async () => {
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.click(screen.getByRole('button', { name: 'Neutral' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockSubmitScorecard).toHaveBeenCalledWith(
        'tenant-001',
        'iv-001',
        expect.not.objectContaining({ notes: expect.anything() }),
      );
    });
  });

  it('shows a success toast, calls onSubmitted with interviewId, and closes the panel', async () => {
    const onSubmitted = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderPanel({ onSubmitted, onClose });

    await rateRequired(user);
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'Scorecard submitted' }),
      );
      expect(onSubmitted).toHaveBeenCalledWith('iv-001');
      expect(onClose).toHaveBeenCalled();
    });
  });

  it('includes the candidate name in the success toast description', async () => {
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          description: expect.stringContaining('Jane Doe'),
        }),
      );
    });
  });

  it('shows an error toast when submitScorecard rejects', async () => {
    mockSubmitScorecard.mockRejectedValue(new Error('Network error'));
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.click(screen.getByRole('button', { name: 'Neutral' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith({
        type: 'error',
        title: 'Failed to submit scorecard',
      });
    });
  });

  it('does not call onSubmitted or onClose when the request fails', async () => {
    mockSubmitScorecard.mockRejectedValue(new Error('Network error'));
    const onSubmitted = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderPanel({ onSubmitted, onClose });

    await rateRequired(user);
    await user.click(screen.getByRole('button', { name: 'Neutral' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'error' }));
    });
    expect(onSubmitted).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('shows "Submitting…" label and disables the button while the request is in flight', async () => {
    mockSubmitScorecard.mockImplementation(() => new Promise(() => {})); // never resolves
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(screen.getByText('Submitting…')).toBeInTheDocument();
    });
    expect(screen.getByText('Submitting…').closest('button')).toBeDisabled();
  });
});

// ── Cancel ────────────────────────────────────────────────────────────────
describe('Cancel button', () => {
  it('calls onClose when Cancel is clicked', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderPanel({ onClose });

    await user.click(screen.getByRole('button', { name: /cancel/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

// ── Suggested questions accordion ─────────────────────────────────────────
describe('Suggested questions accordion', () => {
  it('hides questions by default', () => {
    renderPanel();
    expect(screen.queryByText(/Tell me about yourself/i)).not.toBeInTheDocument();
  });

  it('reveals questions when the accordion is expanded', async () => {
    const user = userEvent.setup();
    renderPanel();

    await user.click(screen.getByRole('button', { name: /show suggested questions/i }));

    expect(screen.getByText(/Tell me about yourself/i)).toBeInTheDocument();
  });

  it('hides questions again after collapsing', async () => {
    const user = userEvent.setup();
    renderPanel();

    await user.click(screen.getByRole('button', { name: /show suggested questions/i }));
    await user.click(screen.getByRole('button', { name: /hide suggested questions/i }));

    expect(screen.queryByText(/Tell me about yourself/i)).not.toBeInTheDocument();
  });
});

// ── Private checkbox ──────────────────────────────────────────────────────
describe('Private review checkbox', () => {
  it('renders the checkbox unchecked by default', () => {
    renderPanel();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('toggles checked state when clicked', async () => {
    const user = userEvent.setup();
    renderPanel();

    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);

    expect(checkbox).toBeChecked();
  });
});

// ── PE-368: special-character-only notes validation ───────────────────────
describe('PE-368 — special-character-only notes validation', () => {
  it('blocks submission and shows an error toast when main notes contains only special characters', async () => {
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.type(screen.getByPlaceholderText(/overall impression/i), '!@#$%^&*()');
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
          title: expect.stringContaining('letter or number'),
        }),
      );
    });
    expect(mockSubmitScorecard).not.toHaveBeenCalled();
  });

  it('blocks submission when a criterion note contains only special characters and names the criterion', async () => {
    const user = userEvent.setup();
    renderPanel({ interview: PHONE_INTERVIEW });

    await rateRequired(user);
    await user.type(screen.getByPlaceholderText(/notes on communication/i), '!!!###$$$%%%^^^');
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
          title: 'Communication notes must contain at least one letter or number',
        }),
      );
    });
    expect(mockSubmitScorecard).not.toHaveBeenCalled();
  });

  it('allows submission when main notes contains alphanumeric characters mixed with special chars', async () => {
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.type(screen.getByPlaceholderText(/overall impression/i), 'Great! 100% recommended.');
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockSubmitScorecard).toHaveBeenCalled();
    });
  });

  it('allows submission when all notes fields are left empty', async () => {
    const user = userEvent.setup();
    renderPanel();

    await rateRequired(user);
    await user.click(screen.getByRole('button', { name: 'Neutral' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockSubmitScorecard).toHaveBeenCalled();
    });
  });
});

// ── PE-377: required-criteria enforcement ─────────────────────────────────
describe('PE-377 — required criteria enforcement', () => {
  async function rate(user: ReturnType<typeof userEvent.setup>, label: string, stars: number) {
    await user.click(screen.getByRole('button', { name: `${label} ${stars} stars` }));
  }

  it('marks required criteria with an asterisk and leaves optional criteria unmarked', () => {
    renderPanel({ interview: TECHNICAL_INTERVIEW });
    // Code Quality is the only optional TECHNICAL criterion (required: false)
    expect(screen.getByText('Code Quality').textContent).not.toContain('*');
    expect(screen.getByText('Technical Skills').textContent).toContain('*');
    expect(screen.getByText('Problem Solving').textContent).toContain('*');
  });

  it('exposes the required state to assistive tech, one marker per required criterion', () => {
    renderPanel({ interview: TECHNICAL_INTERVIEW });
    // TECHNICAL has 3 required criteria (Problem Solving, Technical Skills,
    // Communication); Code Quality is optional and must not carry the marker.
    expect(screen.getAllByRole('img', { name: 'required' })).toHaveLength(3);
  });

  it('blocks submission and names every unrated required criterion when only a recommendation is chosen', async () => {
    const user = userEvent.setup();
    renderPanel({ interview: PHONE_INTERVIEW });

    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'error' }));
    });
    const title = mockAddToast.mock.calls.at(-1)?.[0].title as string;
    expect(title).toContain('Communication');
    expect(title).toContain('Culture Fit');
    expect(title).toContain('Role Understanding');
    expect(mockSubmitScorecard).not.toHaveBeenCalled();
  });

  it('names only the still-unrated required criterion when the others are rated', async () => {
    const user = userEvent.setup();
    renderPanel({ interview: PHONE_INTERVIEW });

    await rate(user, 'Communication', 4);
    await rate(user, 'Culture Fit', 5);
    // Role Understanding left unrated
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'error' }));
    });
    const title = mockAddToast.mock.calls.at(-1)?.[0].title as string;
    expect(title).toContain('Role Understanding');
    expect(title).not.toContain('Communication');
    expect(title).not.toContain('Culture Fit');
    expect(mockSubmitScorecard).not.toHaveBeenCalled();
  });

  it('submits with section ratings once every required criterion is rated', async () => {
    const user = userEvent.setup();
    renderPanel({ interview: PHONE_INTERVIEW });

    await rate(user, 'Communication', 4);
    await rate(user, 'Culture Fit', 4);
    await rate(user, 'Role Understanding', 4);
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockSubmitScorecard).toHaveBeenCalledWith(
        'tenant-001',
        'iv-001',
        expect.objectContaining({
          recommendation: 'HIRE',
          overallRating: 4,
          sections: expect.objectContaining({
            communication: { rating: 4 },
            culture_fit: { rating: 4 },
            role_understanding: { rating: 4 },
          }),
        }),
      );
    });
  });

  it('submits when every required criterion is rated but an optional criterion is left blank', async () => {
    const user = userEvent.setup();
    renderPanel({ interview: TECHNICAL_INTERVIEW });

    // TECHNICAL required: Problem Solving, Technical Skills, Communication.
    // Code Quality is required:false — leave it unrated and the guard must still pass.
    await rate(user, 'Problem Solving', 4);
    await rate(user, 'Technical Skills', 4);
    await rate(user, 'Communication', 4);
    await user.click(screen.getByRole('button', { name: 'Hire' }));
    await user.click(screen.getByRole('button', { name: /submit scorecard/i }));

    await waitFor(() => {
      expect(mockSubmitScorecard).toHaveBeenCalledWith(
        'tenant-001',
        'iv-002',
        expect.objectContaining({
          recommendation: 'HIRE',
          sections: expect.not.objectContaining({ code_quality: expect.anything() }),
        }),
      );
    });
  });
});
