import { useState, useEffect, useCallback } from 'react';
import Toolbar from './components/Toolbar';
import Canvas from './components/Canvas';
import DiagramManager from './components/DiagramManager';
import { initDB, getShapes, getConnections, getCanvasState, saveShape, deleteShape, saveConnection, updateConnection, deleteConnection, saveCanvasState, getDiagrams } from './db/database';
import { SHAPE_CONFIGS } from './utils/shapes';

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function App() {
  const [dbReady, setDbReady] = useState(false);
  const [currentDiagram, setCurrentDiagram] = useState(null);
  const [shapes, setShapes] = useState([]);
  const [connections, setConnections] = useState([]);
  const [selectedShapeId, setSelectedShapeId] = useState(null);
  const [selectedConnectionId, setSelectedConnectionId] = useState(null);
  const [canvasState, setCanvasState] = useState({ panX: 0, panY: 0, zoom: 1 });
  const [connecting, setConnecting] = useState(null);
  const [diagrams, setDiagrams] = useState([]);
  const [dark, setDark] = useState(false);
  const [clipboard, setClipboard] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    initDB().then(() => {
      setDbReady(true);
      setDiagrams(getDiagrams());
    });
  }, []);

  const loadDiagram = useCallback((diagramId) => {
    const loadedShapes = getShapes(diagramId);
    const loadedConnections = getConnections(diagramId);
    const state = getCanvasState(diagramId);

    setShapes(loadedShapes);
    setConnections(loadedConnections);
    setCanvasState(state || { panX: 0, panY: 0, zoom: 1 });
    setSelectedShapeId(null);
    setSelectedConnectionId(null);
    setConnecting(null);
    setDiagrams(getDiagrams());
  }, []);

  const handleAddShape = useCallback((type) => {
    if (!currentDiagram) return;

    const config = SHAPE_CONFIGS[type];
    const centerX = (-canvasState.panX + window.innerWidth / 2 - 64 - canvasState.panX) / canvasState.zoom / 2;
    const centerY = (-canvasState.panY + window.innerHeight / 2) / canvasState.zoom / 2;

    const newShape = {
      id: crypto.randomUUID?.() || uuid(),
      diagramId: currentDiagram,
      type,
      x: centerX + (Math.random() - 0.5) * 100,
      y: centerY + (Math.random() - 0.5) * 100,
      width: config.defaultWidth,
      height: config.defaultHeight,
      text: '',
      color: config.color,
    };

    saveShape(newShape);
    setShapes((prev) => [...prev, newShape]);
  }, [currentDiagram, canvasState]);

  const handleUpdateShape = useCallback((updatedShape) => {
    saveShape(updatedShape);
    setShapes((prev) => prev.map((s) => (s.id === updatedShape.id ? updatedShape : s)));
  }, []);

  const handleDeleteShape = useCallback((id) => {
    deleteShape(id, currentDiagram);
    setShapes((prev) => prev.filter((s) => s.id !== id));
    if (selectedShapeId === id) setSelectedShapeId(null);
  }, [currentDiagram, selectedShapeId]);

  const handleAddConnection = useCallback((conn) => {
    const fromShape = shapes.find((s) => s.id === conn.fromShape);
    let label = '';
    if (fromShape && (fromShape.type === 'decision' || fromShape.type === 'or_gate')) {
      const existingConns = connections.filter((c) => c.fromShape === conn.fromShape);
      label = existingConns.length === 0 ? '1' : '0';
    }
    const newConn = {
      id: crypto.randomUUID?.() || uuid(),
      diagramId: currentDiagram,
      ...conn,
      label,
    };
    saveConnection(newConn);
    setConnections((prev) => [...prev, newConn]);
    setConnecting(null);
  }, [currentDiagram, shapes, connections]);

  const handleStartConnection = useCallback((shapeId, point) => {
    setConnecting({ fromShape: shapeId, fromPoint: point });
  }, []);

  const handleEndConnection = useCallback((toShape, toPoint) => {
    if (toShape === null && toPoint === null) {
      setConnecting(null);
      return;
    }
    if (connecting && connecting.fromShape !== toShape) {
      handleAddConnection({
        fromShape: connecting.fromShape,
        fromPoint: connecting.fromPoint,
        toShape,
        toPoint,
      });
    } else {
      setConnecting(null);
    }
  }, [connecting, handleAddConnection]);

  const handleDeleteConnection = useCallback((id) => {
    deleteConnection(id, currentDiagram);
    setConnections((prev) => prev.filter((c) => c.id !== id));
  }, [currentDiagram]);

  const handleUpdateConnection = useCallback((updatedConn) => {
    updateConnection(updatedConn);
    setConnections((prev) => prev.map((c) => (c.id === updatedConn.id ? updatedConn : c)));
  }, []);

  const handleUpdateCanvasState = useCallback((state) => {
    setCanvasState(state);
    if (currentDiagram) {
      saveCanvasState(currentDiagram, state.panX, state.panY, state.zoom);
    }
  }, [currentDiagram]);

  const handleSelectDiagram = (id) => {
    setCurrentDiagram(id);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && !e.target.closest('input, textarea, [contenteditable]')) {
        if (selectedShapeId) {
          handleDeleteShape(selectedShapeId);
          setSelectedShapeId(null);
        } else if (selectedConnectionId) {
          handleDeleteConnection(selectedConnectionId);
          setSelectedConnectionId(null);
        }
      }

      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      if (isCtrlOrMeta && e.key === 'c' && selectedShapeId && !e.target.closest('input, textarea, [contenteditable]')) {
        e.preventDefault();
        const shapeToCopy = shapes.find((s) => s.id === selectedShapeId);
        if (shapeToCopy) {
          setClipboard({ ...shapeToCopy });
          setToast('Figura copiada');
          setTimeout(() => setToast(null), 1500);
        }
      }

      if (isCtrlOrMeta && e.key === 'v' && clipboard && !e.target.closest('input, textarea, [contenteditable]')) {
        e.preventDefault();
        const newShape = {
          ...clipboard,
          id: crypto.randomUUID?.() || uuid(),
          x: clipboard.x + 30,
          y: clipboard.y + 30,
        };
        saveShape(newShape);
        setShapes((prev) => [...prev, newShape]);
        setSelectedShapeId(newShape.id);
        setClipboard({ ...newShape });
        setToast('Figura pegada');
        setTimeout(() => setToast(null), 1500);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedShapeId, selectedConnectionId, handleDeleteShape, handleDeleteConnection, shapes, clipboard]);

  if (!dbReady) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-screen flex flex-col ${dark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <header className={`h-14 border-b flex items-center justify-between px-4 shadow-sm ${dark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
          </svg>
          <h1 className={`text-lg font-semibold ${dark ? 'text-gray-100' : 'text-gray-800'}`}>FlowChart</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDark(!dark)}
            className={`p-2 rounded-lg transition-colors ${dark ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {dark ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>

          <DiagramManager
            currentDiagram={currentDiagram}
            diagrams={diagrams}
            onSelectDiagram={handleSelectDiagram}
            onLoad={loadDiagram}
            onRefresh={() => setDiagrams(getDiagrams())}
            dark={dark}
          />
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <Toolbar onAddShape={handleAddShape} dark={dark} />

        {currentDiagram ? (
          <Canvas
            shapes={shapes}
            connections={connections}
            onAddShape={handleAddShape}
            onUpdateShape={handleUpdateShape}
            onDeleteShape={handleDeleteShape}
            onSelectShape={setSelectedShapeId}
            selectedShapeId={selectedShapeId}
            onAddConnection={handleAddConnection}
            onUpdateConnection={handleUpdateConnection}
            onDeleteConnection={handleDeleteConnection}
            canvasState={canvasState}
            onUpdateCanvasState={handleUpdateCanvasState}
            connecting={connecting}
            onStartConnection={handleStartConnection}
            onEndConnection={handleEndConnection}
            dark={dark}
            selectedConnectionId={selectedConnectionId}
            onSelectConnection={setSelectedConnectionId}
          />
        ) : (
          <div className={`flex-1 flex items-center justify-center ${dark ? 'bg-gray-950' : 'bg-gray-50'}`}>
            <div className="text-center">
              <svg className={`w-20 h-20 mx-auto mb-4 ${dark ? 'text-gray-700' : 'text-gray-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
              <h2 className={`text-xl font-semibold mb-2 ${dark ? 'text-gray-600' : 'text-gray-400'}`}>Selecciona o crea un diagrama</h2>
              <p className={`text-sm ${dark ? 'text-gray-700' : 'text-gray-400'}`}>Usa los botones de arriba para comenzar</p>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg text-sm z-50 animate-fade-in">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
