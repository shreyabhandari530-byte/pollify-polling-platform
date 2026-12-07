import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = 'No items match your current view.',
  action = null,
}) {
  return (
    <div className="state-card">
      <div className="state-card__icon">
        <Icon size={28} />
      </div>
      <h3 className="state-card__title">{title}</h3>
      <p className="state-card__description">{description}</p>
      {action && <div className="state-card__action">{action}</div>}
    </div>
  );
}
