import { useState, useRef } from 'react';
import { getShapePath, getConnectionPoint } from '../utils/geometry';
import { SHAPE_CONFIGS, CONNECTION_POINTS } from '../utils/shapes';

export default function ShapeRenderer({
  shape,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onStartConnection,
  onEndConnection,
  zoom,
  isConnecting,
  dark,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(shape.text);
  const dragRef = useRef({ startX: 0, startY: 0, shapeX: 0, shapeY: 0 });

  const config = SHAPE_CONFIGS[shape.type] || SHAPE_CONFIGS.process;
  const path = getShapePath(shape.type, shape.width, shape.height);

  const handleMouseDown = (e) => {
    if (e.target.closest('.connection-point') || e.target.closest('.shape-actions')) return;
    e.stopPropagation();
    onSelect(shape.id);
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      shapeX: shape.x,
      shapeY: shape.y,
    };
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const dx = (e.clientX - dragRef.current.startX) / zoom;
    const dy = (e.clientY - dragRef.current.startY) / zoom;
    onUpdate({
      ...shape,
      x: dragRef.current.shapeX + dx,
      y: dragRef.current.shapeY + dy,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTextSubmit = () => {
    onUpdate({ ...shape, text });
    setEditing(false);
  };

  return (
    <g
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    >
      {isSelected && (
        <rect
          x={shape.x - 4}
          y={shape.y - 4}
          width={shape.width + 8}
          height={shape.height + 8}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="2"
          strokeDasharray="5,3"
          rx="4"
        />
      )}

      <path
        d={path}
        transform={`translate(${shape.x}, ${shape.y})`}
        fill={isSelected ? `${config.color}22` : `${config.color}11`}
        stroke="none"
      />
      <path
        d={path}
        transform={`translate(${shape.x}, ${shape.y})`}
        fill="none"
        stroke={isSelected ? '#3b82f6' : config.color}
        strokeWidth={isSelected ? 2.5 : 1.8}
      />

      {editing ? (
        <foreignObject x={shape.x} y={shape.y} width={shape.width} height={shape.height} style={{ pointerEvents: 'auto' }}>
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={handleTextSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleTextSubmit();
              if (e.key === 'Escape') {
                setText(shape.text);
                setEditing(false);
              }
            }}
            className="w-full h-full text-center text-sm bg-transparent outline-none"
            style={{ color: dark ? '#e5e7eb' : '#1f2937' }}
            onMouseDown={(e) => e.stopPropagation()}
          />
        </foreignObject>
      ) : (
        <foreignObject x={shape.x} y={shape.y} width={shape.width} height={shape.height} style={{ pointerEvents: 'auto' }}>
          <div
            className="w-full h-full flex items-center justify-center px-1"
            style={{
              color: dark ? '#e5e7eb' : '#1f2937',
              fontSize: '12px',
              fontWeight: 500,
              textAlign: 'center',
              lineHeight: '1.3',
              wordBreak: 'break-word',
              overflow: 'hidden',
            }}
            onMouseDown={(e) => {
              if (!isConnecting) {
                e.stopPropagation();
                onSelect(shape.id);
                setIsDragging(true);
                dragRef.current = {
                  startX: e.clientX,
                  startY: e.clientY,
                  shapeX: shape.x,
                  shapeY: shape.y,
                };
              }
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setEditing(true);
            }}
          >
            {shape.text || config.label}
          </div>
        </foreignObject>
      )}

      {isSelected && (
        <>
          {Object.entries(CONNECTION_POINTS).map(([point, cp]) => {
            const px = shape.x + cp.x * shape.width;
            const py = shape.y + cp.y * shape.height;
            return (
              <circle
                key={point}
                cx={px}
                cy={py}
                r="6"
                fill="white"
                stroke="#3b82f6"
                strokeWidth="2"
                className="connection-point"
                style={{ cursor: 'crosshair' }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  if (isConnecting) {
                    onEndConnection(shape.id, point);
                  } else {
                    onStartConnection(shape.id, point);
                  }
                }}
              />
            );
          })}

          <g className="shape-actions" transform={`translate(${shape.x + shape.width + 8}, ${shape.y - 8})`}>
            <rect width="24" height="24" rx="4" fill="#ef4444" style={{ cursor: 'pointer' }}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); onDelete(shape.id); }}
            >
            </rect>
            <text x="12" y="12" textAnchor="middle" dominantBaseline="central" fill="white" fontSize="14" fontWeight="bold" style={{ pointerEvents: 'none' }}>
              ×
            </text>
          </g>
        </>
      )}
    </g>
  );
}
