import '../App.css';

export default function LayoutToolbar({
  widgets,
  hidden,
  onToggle,
  onResetLayout,
  onSavePreferred,
  onLoadPreferred,
  compact = false,
  message,
}) {
  const handleSelect = (e) => {
    const id = e.target.value;
    if (!id) return;
    onToggle(id);
  };

  return (
    <div className="pill layout-toolbar">
      <div className="section-title" style={{ margin: 0, marginRight: 12 }}>
        Widgets
      </div>
      {compact ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', width: '100%' }}>
          <select className="select select-compact" onChange={handleSelect} value="">
            <option value="" disabled>
              Show / Hide
            </option>
            {widgets.map((w) => (
              <option key={w.id} value={w.id}>
                {hidden.includes(w.id) ? 'Show' : 'Hide'} {w.title}
              </option>
            ))}
          </select>
          <button className="button secondary" onClick={onResetLayout}>
            Reset
          </button>
          <button className="button secondary" onClick={onSavePreferred}>
            Save preferred
          </button>
          <button className="button secondary" onClick={onLoadPreferred}>
            Load preferred
          </button>
          {message ? <div className="tag">{message}</div> : null}
        </div>
      ) : (
        <>
          {widgets.map((w) => (
            <button
              key={w.id}
              className="button secondary"
              onClick={() => onToggle(w.id)}
            >
              {hidden.includes(w.id) ? 'Show' : 'Hide'} {w.title}
            </button>
          ))}
          <button className="button secondary" onClick={onResetLayout}>
            Reset layout
          </button>
          <button className="button secondary" onClick={onSavePreferred}>
            Save preferred
          </button>
          <button className="button secondary" onClick={onLoadPreferred}>
            Load preferred
          </button>
          {message ? <div className="tag">{message}</div> : null}
        </>
      )}
    </div>
  );
}

