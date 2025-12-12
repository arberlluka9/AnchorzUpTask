import '../../App.css';

export default function WidgetShell({ title, actions, children }) {
  return (
    <div className="widget">
      <div className="widget-header">
        <div className="section-title" style={{ margin: 0 }}>
          {title}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {actions}
        </div>
      </div>
      <div className="widget-body">{children}</div>
    </div>
  );
}

