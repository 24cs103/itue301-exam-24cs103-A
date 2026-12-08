import { useAuth } from '../context/AuthContext';

function AgentPanel() {
  const { customer } = useAuth();

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Agent Operations Workspace</span>
          <h1>Courier Agent Panel</h1>
          <p>
            Signed in as <strong>{customer?.name || 'Courier Agent'}</strong>.
            This lazy-loaded workspace is restricted to agent accounts.
          </p>
        </div>
      </div>

      <div className="card agent-placeholder">
        <h2>Parcel Status Updates</h2>
        <p>
          Agent dispatch and parcel status update controls will be connected to
          the backend agent APIs in Task 3.
        </p>
      </div>
    </section>
  );
}

export default AgentPanel;
