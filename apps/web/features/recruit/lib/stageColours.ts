// Named properties give definite `string` on dot access (used in PIPELINE_STAGE_CONFIG).
// The index signature allows dynamic string lookups in component code.
export interface StageColourMap {
  applied: string;
  screening: string;
  sent_to_client: string;
  interview: string;
  reference_check: string;
  training: string;
  dbs: string;
  stage_2_compliance: string;
  client_interview: string;
  offer: string;
  hired: string;
  rejected: string;
  withdrawn: string;
  [stage: string]: string;
}

export const STAGE_COLOURS: StageColourMap = {
  applied:            '#6366F1',
  screening:          '#6366F1',
  sent_to_client:     '#A78BFA',
  interview:          '#0EA5E9',
  reference_check:    '#F59E0B',
  training:           '#F59E0B',
  dbs:                '#F59E0B',
  stage_2_compliance: '#F59E0B',
  client_interview:   '#0EA5E9',
  offer:              '#22C55E',
  hired:              '#22C55E',
  rejected:           '#EF4444',
  withdrawn:          '#64748B',
};
