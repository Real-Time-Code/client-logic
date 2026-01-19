import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as monaco from 'monaco-editor';
import {Terminal} from "../components/Terminal.tsx";

// Configure Monaco workers
self.MonacoEnvironment = {
  getWorker: function (_workerId: string, label: string) {
    const getWorkerModule = (moduleUrl: string) => {
      return new Worker(new URL(moduleUrl, import.meta.url), { type: 'module' });
    };

    switch (label) {
      case 'json':
        return getWorkerModule('monaco-editor/esm/vs/language/json/json.worker?worker');
      case 'css':
      case 'scss':
      case 'less':
        return getWorkerModule('monaco-editor/esm/vs/language/css/css.worker?worker');
      case 'html':
      case 'handlebars':
      case 'razor':
        return getWorkerModule('monaco-editor/esm/vs/language/html/html.worker?worker');
      case 'typescript':
      case 'javascript':
        return getWorkerModule('monaco-editor/esm/vs/language/typescript/ts.worker?worker');
      default:
        return getWorkerModule('monaco-editor/esm/vs/editor/editor.worker?worker');
    }
  }
};

const DEFAULT_CODE = `// Welcome to RT Code!
// Start coding ...

function hello() {
  console.log("Hello, World!");
}

hello();
`;

export default function EditorPage() {
  const editorRef = useRef<HTMLDivElement>(null);
  const monacoRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });


  useEffect(() => {
    if (!editorRef.current) return;

    const editor = monaco.editor.create(editorRef.current, {
      value: DEFAULT_CODE,
      language: 'javascript',
      theme: 'vs-dark',
      fontSize: 14,
      minimap: { enabled: true },
      automaticLayout: true,
      padding: { top: 16 },
      scrollBeyondLastLine: false,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
    });

    monacoRef.current = editor;

    editor.onDidChangeCursorPosition((e) => {
      setCursorPosition({ line: e.position.lineNumber, column: e.position.column });
    });

    return () => {
      editor.dispose();
    };
  }, []);



  return (
    <div className="h-screen flex flex-col bg-[#1e1e1e] overflow-hidden">
      <header className="flex items-center justify-between px-4 py-3 bg-[#252526] border-b border-[#3c3c3c]">
        <Link to="/" className="text-white">
          RT Code
        </Link>
      </header>

      <div ref={editorRef} className="flex-1 overflow-hidden" />
      <Terminal />

      <footer className="flex items-center justify-between px-4 py-1 bg-[#007acc] text-xs text-white">
        <div className="flex items-center gap-4">
          <span>Ln {cursorPosition.line}, Col {cursorPosition.column}</span>
        </div>
        <div className="flex items-center gap-4">
          <span>JavaScript</span>
          <span>UTF-8</span>
        </div>
      </footer>
    </div>
  );
}
