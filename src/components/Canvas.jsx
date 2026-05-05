import { useState, useRef, useCallback, useEffect } from 'react';
import ShapeRenderer from './ShapeRenderer';
import { generateConnectionPath, getConnectionPoint, getConnectionMidPoint } from '../utils/geometry';
import { SHAPE_CONFIGS } from '../utils/shapes';

export default function Canvas({
  shapes,
  connections,
  onAddShape,
  onUpdateShape,
  onDeleteShape,
  onSelectShape,
  selectedShapeId,
  onAddConnection,
  onUpdateConnection,
  onDeleteConnection,
  canvasState,
  onUpdateCanvasState,
  connecting,
  onStartConnection,
  onEndConnection,
  dark,
  selectedConnectionId,
  onSelectConnection,
}) {
  const svgRef = useRef(null);
  const [isPanning, setIsPanning] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [editingConn, setEditingConn] = useState(null);
  const [draggingConn, setDraggingConn] = useState(null);
  const panRef = useRef({ startX: 0, startY: 0, panX: 0, panY: 0 });
  const connDragRef = useRef({ startX: 0, startY: 0, labelX: 0, labelY: 0 });

  const { panX, panY, zoom } = canvasState;

  const screenToWorld = useCallback(
    (sx, sy) => {
      const rect = svgRef.current.getBoundingClientRect();
      return {
        x: (sx - rect.left - panX) / zoom,
        y: (sy - rect.top - panY) / zoom,
      };
    },
    [panX, panY, zoom]
  );

  const handleWheel = (e) => {
    e.preventDefault();
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.min(Math.max(zoom * delta, 0.1), 5);

    const scale = newZoom / zoom;
    const newPanX = mouseX - (mouseX - panX) * scale;
    const newPanY = mouseY - (mouseY - panY) * scale;

    onUpdateCanvasState({ panX: newPanX, panY: newPanY, zoom: newZoom });
  };

  const handleMouseDown = (e) => {
    if (e.target === svgRef.current || e.target.tagName === 'rect') {
      setIsPanning(true);
      panRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        panX,
        panY,
      };
      onSelectShape(null);
    }
  };

  const handleMouseMove = (e) => {
    const world = screenToWorld(e.clientX, e.clientY);
    setMousePos(world);

    if (draggingConn) {
      const dx = (e.clientX - connDragRef.current.startX) / zoom;
      const dy = (e.clientY - connDragRef.current.startY) / zoom;
      const conn = connections.find((c) => c.id === draggingConn);
      if (conn) {
        const newLabelX = connDragRef.current.labelX + dx;
        const newLabelY = connDragRef.current.labelY + dy;
        onUpdateConnection({ ...conn, labelX: newLabelX, labelY: newLabelY });
      }
      return;
    }

    if (isPanning) {
      const dx = e.clientX - panRef.current.startX;
      const dy = e.clientY - panRef.current.startY;
      onUpdateCanvasState({
        panX: panRef.current.panX + dx,
        panY: panRef.current.panY + dy,
        zoom,
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggingConn(null);
  };

  const handleCanvasClick = (e) => {
    if (connecting) {
      return;
    }
    if (e.target === svgRef.current) {
      onSelectConnection(null);
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsPanning(false);
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onEndConnection(null, null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEndConnection]);

  const renderConnections = () => {
    return connections.map((conn) => {
      const fromShape = shapes.find((s) => s.id === conn.fromShape);
      const toShape = shapes.find((s) => s.id === conn.toShape);
      if (!fromShape || !toShape) return null;

      const path = generateConnectionPath(fromShape, conn.fromPoint, toShape, conn.toPoint);
      const { mx, my, perpX, perpY } = getConnectionMidPoint(fromShape, conn.fromPoint, toShape, conn.toPoint);
      const labelOffset = 15;
      const labelX = mx + perpX * labelOffset;
      const labelY = my + perpY * labelOffset;

      const finalLabelX = conn.labelX !== undefined && conn.labelX !== null ? conn.labelX : labelX;
      const finalLabelY = conn.labelY !== undefined && conn.labelY !== null ? conn.labelY : labelY;
      const isSelected = selectedConnectionId === conn.id;

      const isDecision = fromShape?.type === 'decision' || fromShape?.type === 'or_gate';
      const shouldShowLabel = isDecision && conn.label !== '';

      return (
        <g key={conn.id}>
          <path
            d={path}
            fill="none"
            stroke={isSelected ? '#3b82f6' : '#6b7280'}
            strokeWidth={isSelected ? 3 : 2}
            markerEnd="url(#arrowhead)"
            onClick={(e) => { e.stopPropagation(); onSelectConnection(conn.id); }}
            style={{ cursor: 'pointer' }}
          />
          <path
            d={path}
            fill="none"
            stroke="transparent"
            strokeWidth="16"
            style={{ cursor: 'pointer' }}
            onClick={(e) => { e.stopPropagation(); onSelectConnection(conn.id); }}
          />
          {shouldShowLabel && editingConn === conn.id ? (
            <foreignObject x={finalLabelX - 20} y={finalLabelY - 12} width="40" height="24">
              <input
                autoFocus
                value={conn.label}
                onChange={(e) => {
                  const updated = { ...conn, label: e.target.value, labelX: finalLabelX, labelY: finalLabelY };
                  onUpdateConnection(updated);
                }}
                onBlur={() => setEditingConn(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setEditingConn(null);
                  if (e.key === 'Escape') setEditingConn(null);
                }}
                className="w-full h-full text-center text-xs bg-transparent outline-none"
                style={{ color: '#3b82f6' }}
                onClick={(e) => e.stopPropagation()}
              />
            </foreignObject>
          ) : shouldShowLabel ? (
            <g>
              <circle
                cx={finalLabelX}
                cy={finalLabelY}
                r="12"
                fill={dark ? '#1e3a5f' : '#dbeafe'}
                stroke="#3b82f6"
                strokeWidth="2"
                style={{ cursor: 'grab', userSelect: 'none' }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setEditingConn(conn.id);
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setDraggingConn(conn.id);
                  connDragRef.current = { startX: e.clientX, startY: e.clientY, labelX: finalLabelX, labelY: finalLabelY };
                }}
              />
              <text
                x={finalLabelX}
                y={finalLabelY}
                textAnchor="middle"
                dominantBaseline="central"
                fill={dark ? '#93c5fd' : '#1d4ed8'}
                fontSize="14"
                fontWeight="800"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                {conn.label}
              </text>
            </g>
          ) : null}
          {isSelected && (
            <g
              transform={`translate(${mx - 8}, ${my - 8})`}
              style={{ cursor: 'pointer' }}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteConnection(conn.id);
                onSelectConnection(null);
              }}
            >
              <circle cx="8" cy="8" r="10" fill="#ef4444" />
              <text x="8" y="8" textAnchor="middle" dominantBaseline="central" fill="white" fontSize="14" fontWeight="bold" style={{ pointerEvents: 'none' }}>
                ×
              </text>
            </g>
          )}
        </g>
      );
    });
  };

  const renderTempConnection = () => {
    if (!connecting) return null;
    const fromShape = shapes.find((s) => s.id === connecting.fromShape);
    if (!fromShape) return null;

    const from = {
      x: fromShape.x + (connecting.fromPoint === 'left' ? 0 : connecting.fromPoint === 'right' ? fromShape.width : fromShape.width / 2),
      y: fromShape.y + (connecting.fromPoint === 'top' ? 0 : connecting.fromPoint === 'bottom' ? fromShape.height : fromShape.height / 2),
    };

    return (
      <path
        d={`M ${from.x} ${from.y} L ${mousePos.x} ${mousePos.y}`}
        fill="none"
        stroke="#3b82f6"
        strokeWidth="2"
        strokeDasharray="5,5"
      />
    );
  };

  return (
    <div className={`flex-1 relative overflow-hidden ${dark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <svg
        ref={svgRef}
        className="w-full h-full"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onClick={handleCanvasClick}
        style={{ cursor: isPanning ? 'grabbing' : connecting ? 'crosshair' : 'default' }}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="10"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#6b7280" />
          </marker>
          <pattern
            id="grid"
            width={40 * zoom}
            height={40 * zoom}
            patternUnits="userSpaceOnUse"
            x={panX % (40 * zoom)}
            y={panY % (40 * zoom)}
          >
            <circle
              cx={20 * zoom}
              cy={20 * zoom}
              r="1"
              fill={dark ? '#4b5563' : '#d1d5db'}
              opacity="0.5"
            />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#grid)" />

        <g transform={`translate(${panX}, ${panY}) scale(${zoom})`}>
          {renderConnections()}
          {renderTempConnection()}

          {shapes.map((shape) => (
            <ShapeRenderer
              key={shape.id}
              shape={shape}
              isSelected={shape.id === selectedShapeId}
              onSelect={onSelectShape}
              onUpdate={onUpdateShape}
              onDelete={onDeleteShape}
              onStartConnection={onStartConnection}
              onEndConnection={onEndConnection}
              isConnecting={!!connecting}
              zoom={zoom}
              dark={dark}
            />
          ))}
        </g>
      </svg>

      <div className={`absolute bottom-4 left-4 rounded-lg shadow-md px-3 py-2 text-xs flex items-center gap-3 ${dark ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500'}`}>
        <span>Zoom: {Math.round(zoom * 100)}%</span>
        <span>|</span>
        <span>Scroll para zoom</span>
        <span>|</span>
        <span>Arrastra para mover</span>
        {connecting && (
          <>
            <span>|</span>
            <span className="text-blue-500 font-medium">Conectando... haz clic en otra figura</span>
          </>
        )}
      </div>

      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          onClick={() => onUpdateCanvasState({ panX, panY, zoom: Math.min(zoom * 1.2, 5) })}
          className={`w-9 h-9 rounded-lg shadow-md flex items-center justify-center text-lg font-bold transition-colors ${dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
        >
          +
        </button>
        <button
          onClick={() => onUpdateCanvasState({ panX, panY, zoom: Math.max(zoom * 0.8, 0.1) })}
          className={`w-9 h-9 rounded-lg shadow-md flex items-center justify-center text-lg font-bold transition-colors ${dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
        >
          −
        </button>
        <button
          onClick={() => onUpdateCanvasState({ panX: 0, panY: 0, zoom: 1 })}
          className={`w-9 h-9 rounded-lg shadow-md flex items-center justify-center text-xs font-medium transition-colors ${dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
        >
          ⌂
        </button>
      </div>
    </div>
  );
}
