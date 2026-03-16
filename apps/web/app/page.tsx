/**
 * Root page — redirects to the dashboard
 *
 * Visiting / sends the user to /recruit/dashboard.
 * Middleware will intercept this and redirect to /login if no session exists.
 */

import { redirect } from 'next/navigation';

export default function RootPage() {
  redirect('/recruit/dashboard');
}
