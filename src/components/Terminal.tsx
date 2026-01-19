import {useEffect, useRef, useState, useCallback} from "react";
import {Terminal as Term} from '@xterm/xterm';
import {FitAddon} from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import {io, Socket} from "socket.io-client";

export const Terminal = () => {
    const terminalRef = useRef<HTMLDivElement>(null);
    const termRef = useRef<Term | null>(null);
    const fitAddonRef = useRef<FitAddon | null>(null);
    const socketRef = useRef<Socket | null>(null);
    const [height, setHeight] = useState(192);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        const startY = e.clientY;
        const startHeight = height;

        const handleMouseMove = (e: MouseEvent) => {
            const delta = startY - e.clientY;
            const newHeight = Math.max(100, Math.min(600, startHeight + delta));
            setHeight(newHeight);
            fitAddonRef.current?.fit();
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            fitAddonRef.current?.fit();
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }, [height]);

    useEffect(() => {
        if (!terminalRef.current) return;

        // Socket setup
        const socket = io("http://localhost:8080");
        socketRef.current = socket;

        socket.on("connect", () => {
            console.log("Connected:", socket.id);
        });

        socket.on("disconnect", () => {
            console.log("Disconnected");
        });

        // Terminal setup
        const term = new Term({
            cursorBlink: true,
            fontSize: 14,
            fontFamily: 'monospace',
            theme: {
                background: '#1e1e1e',
                foreground: '#d4d4d4',
                cursor: '#ffffff',
            }
        });
        const fitAddon = new FitAddon();

        term.loadAddon(fitAddon);
        term.open(terminalRef.current);
        fitAddon.fit();
        termRef.current = term;
        fitAddonRef.current = fitAddon;

        term.writeln('Welcome to RT Code Terminal');
        term.writeln('----------------------------');
        term.write('$ ');

        // Send user input to server
        term.onData((data) => {
            socket.emit("terminal-input", data);
        });

        // Receive output from server
        socket.on("terminal-output", (data: string) => {
            term.write(data);
        });

        const handleResize = () => fitAddon.fit();
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            socket.disconnect();
            term.dispose();
        };
    }, []);

    return (
        <div className="relative p-2 border-t border-[#3c3c3c]">
            <div
                onMouseDown={handleMouseDown}
                className="absolute top-0 left-0 right-0 h-1 cursor-ns-resize hover:bg-[#007acc] transition-colors"
            />
            <div ref={terminalRef} style={{height}} className="w-full bg-black"/>
        </div>
    );
};
