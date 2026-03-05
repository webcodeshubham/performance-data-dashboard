/**
 * App Component
 * -------------
 * Root application component.
 *
 * DESIGN DECISION:
 * The App component is intentionally thin — it only renders
 * the Dashboard. In a larger application, this is where you'd
 * add routing, context providers, and error boundaries.
 *
 * Keeping the root component simple makes the architecture
 * clear and the codebase easier to navigate.
 */

import Dashboard from './components/Dashboard/Dashboard';

function App() {
  return <Dashboard />;
}

export default App;
