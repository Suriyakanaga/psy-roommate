function MoodBadge({ sentiment }) {
  const colorMap = {
    Positive: '#3ad29f',
    Neutral: '#f3c26b',
    Negative: '#ff7b7b',
  };

  const color = colorMap[sentiment] || colorMap.Neutral;

  return (
    <div className="mood-badge" style={{ '--mood-color': color }}>
      <div className="mood-indicator" style={{ backgroundColor: color }}></div>
      <span className="mood-label">{sentiment}</span>
    </div>
  );
}

export default MoodBadge;






