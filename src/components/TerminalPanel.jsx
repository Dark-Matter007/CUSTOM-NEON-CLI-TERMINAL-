import React, { useEffect, useRef, useState } from "react";
import { Terminal } from "xterm";
import "xterm/css/xterm.css";
import { Howl } from "howler";
import { runCommand, initShell } from "../utils/commandRunner";

export default function TerminalPanel() {
  const terminalRef = useRef(null);
  const termRef = useRef(null);
  const currentDir = useRef(process.platform === "win32" ? "C:\\" : "~");
  const [externalOutput, setExternalOutput] = useState("");

  useEffect(() => {
    if (termRef.current) return;

    // Initialize Xterm terminal
    const term = new Terminal({
      cursorBlink: true,
      fontFamily: "Share Tech Mono, monospace",
      theme: {
        background: "#050505",
        foreground: "#00fff7",
        cursor: "#00fff7",
      },
      fontSize: 14,
    });

    term.open(terminalRef.current);
    term.writeln("🧠 Cyberpunk Terminal v2.0");
    term.writeln("Initializing interactive shell...\n");

    // Sound feedback
    const keyboardSound = new Howl({
      src: [new URL("../../assets/sounds/keyboard.wav", import.meta.url).href],
      volume: 0.3,
    });

    // Start shell session
    initShell().then((msg) => {
      term.writeln(msg);
      printPrompt();
    });

    let input = "";

    function printPrompt() {
      term.write(`\r\n${currentDir.current}> `);
    }

    // Handle user typing
    term.onData(async (data) => {
      keyboardSound.play();

      if (data === "\r") {
        term.writeln("");
        const output = await runCommand(input);

        // Handle directory change
        if (output.includes("Changed directory to:")) {
          const match = output.match(/Changed directory to: (.*)/);
          if (match) currentDir.current = match[1];
        }

        term.writeln(output);
        input = "";
        printPrompt();
      } else if (data === "\u007F") {
        // Backspace
        if (input.length > 0) {
          input = input.slice(0, -1);
          term.write("\b \b");
        }
      } else {
        input += data;
        term.write(data);
      }
    });

    termRef.current = term;

    // ✅ Listen for output from CodeEditor (IPC)
    if (window.electronAPI && window.electronAPI.onTerminalOutput) {
      window.electronAPI.onTerminalOutput((event, data) => {
        setExternalOutput(data);
        term.writeln(`\n📦 Code Execution Result:\n${data}\n`);
        printPrompt();
      });
    }

    return () => term.dispose();
  }, []);

  return (
    <div
      ref={terminalRef}
      className="w-full h-full border border-neon rounded p-2 overflow-hidden"
    ></div>
  );
}
