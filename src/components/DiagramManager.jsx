import { useState } from 'react';
import { createDiagram, getDiagrams, deleteDiagram } from '../db/database';

export default function DiagramManager({ currentDiagram, diagrams, onSelectDiagram, onLoad, onRefresh, dark }) {
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [showList, setShowList] = useState(false);

  const handleCreate = () => {
    if (!newName.trim()) return;
    const id = createDiagram(newName.trim());
    setNewName('');
    setShowModal(false);
    if (onRefresh) onRefresh();
    onSelectDiagram(id);
    onLoad(id);
  };

  const handleLoad = (id) => {
    onSelectDiagram(id);
    onLoad(id);
    setShowList(false);
    if (onRefresh) onRefresh();
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    deleteDiagram(id);
    if (onRefresh) onRefresh();
    if (currentDiagram === id) {
      onSelectDiagram(null);
    }
  };

  const handleShowList = () => {
    if (onRefresh) onRefresh();
    setShowList(!showList);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowModal(true)}
          className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Nuevo
        </button>
        <button
          onClick={handleShowList}
          className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
            dark
              ? 'bg-gray-800 text-gray-300 border-gray-600 hover:bg-gray-700'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
        >
          Abrir
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className={`rounded-xl shadow-xl p-6 w-80 ${dark ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${dark ? 'text-gray-100' : 'text-gray-800'}`}>Nuevo Diagrama</h3>
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="Nombre del diagrama"
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4 ${
                dark
                  ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400'
                  : 'border-gray-300 text-gray-800'
              }`}
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowModal(false)}
                className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                  dark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Cancelar
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}

      {showList && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className={`rounded-xl shadow-xl p-6 w-96 max-h-96 flex flex-col ${dark ? 'bg-gray-800' : 'bg-white'}`}>
            <h3 className={`text-lg font-semibold mb-4 ${dark ? 'text-gray-100' : 'text-gray-800'}`}>Mis Diagramas</h3>
            <div className="flex-1 overflow-y-auto space-y-2">
              {diagrams.length === 0 ? (
                <p className={`text-sm text-center py-8 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>No hay diagramas guardados</p>
              ) : (
                diagrams.map((d) => (
                  <div
                    key={d.id}
                    onClick={() => handleLoad(d.id)}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                      d.id === currentDiagram
                        ? (dark ? 'bg-blue-900/30 border border-blue-700' : 'bg-blue-50 border border-blue-200')
                        : (dark ? 'hover:bg-gray-700 border border-transparent' : 'hover:bg-gray-50 border border-transparent')
                    }`}
                  >
                    <div>
                      <p className={`text-sm font-medium ${dark ? 'text-gray-100' : 'text-gray-800'}`}>{d.name}</p>
                      <p className={`text-xs ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
                        {new Date(d.updated_at).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={(e) => handleDelete(d.id, e)}
                      className="text-red-400 hover:text-red-600 p-1"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setShowList(false)}
                className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                  dark ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
