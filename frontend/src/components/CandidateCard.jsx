export default function CandidateCard({
  name,
  subtitle = '',
  selected = false,
  isNota = false,
  onSelect,
}) {
  const initials = isNota
    ? 'Ø'
    : (name || 'C')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

  const cardClass = [
    'candidate-option',
    isNota ? 'nota' : '',
    selected ? 'selected' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cardClass}
    >
      <div className="candidate-avatar">{initials}</div>

      <div className="candidate-info">
        <div className="candidate-name">{name}</div>
        {subtitle && <div className="candidate-sub">{subtitle}</div>}
      </div>

      {selected && <span className="badge badge-open">Selected</span>}
    </button>
  );
}
