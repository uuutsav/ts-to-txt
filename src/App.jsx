import React, { useState, useCallback } from 'react';

const App = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [lastFile, setLastFile] = useState(null);

  // 1. Handle Drag Events
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  // 2. The Core Logic: Process and Download
  const processFile = (file) => {
    if (!file) return;

    // Create the new name
    const newFileName = `${file.name}.txt`;

    // Create a blob (a file-like object of immutable raw data)
    // We use the same MIME type as the original or default to plain text
    const blob = new Blob([file], { type: file.type || 'text/plain' });

    // Create a temporary link to trigger the download
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = newFileName;
    
    // Programmatically click the link
    document.body.appendChild(link);
    link.click();

    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Update UI
    setLastFile(newFileName);
    setIsDragging(false);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, []);

  const handleFileInput = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // 3. Simple Inline Styles for the UI
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      fontFamily: 'system-ui, sans-serif',
      backgroundColor: '#f3f4f6',
      color: '#333',
    },
    dropZone: {
      width: '400px',
      height: '250px',
      border: `3px dashed ${isDragging ? '#2563eb' : '#cbd5e1'}`,
      borderRadius: '16px',
      backgroundColor: isDragging ? '#eff6ff' : 'white',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.2s ease',
      cursor: 'pointer',
      position: 'relative',
    },
    text: {
      fontSize: '1.2rem',
      fontWeight: '500',
      color: isDragging ? '#2563eb' : '#64748b',
      pointerEvents: 'none', // Lets clicks pass through to the input
    },
    subText: {
      marginTop: '10px',
      fontSize: '0.9rem',
      color: '#94a3b8',
      pointerEvents: 'none',
    },
    successMsg: {
      marginTop: '20px',
      color: '#059669',
      fontWeight: '600',
    },
    hiddenInput: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      opacity: 0,
      cursor: 'pointer',
    }
  };

  return (
    <div style={styles.container}>
      <h1>Extension Appender</h1>
      <p style={{marginBottom: '20px'}}>Adds <code>.txt</code> to any file and downloads it.</p>

      {/* Drop Zone Area */}
      <div 
        style={styles.dropZone}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Invisible file input covering the whole area allows clicking to upload */}
        <input 
          type="file" 
          onChange={handleFileInput} 
          style={styles.hiddenInput} 
        />

        <div style={styles.text}>
          {isDragging ? "Drop it like it's hot!" : "Drag & Drop or Click"}
        </div>
        <div style={styles.subText}>
          Supports .js, .ts, .md, .html, etc.
        </div>
      </div>

      {lastFile && (
        <div style={styles.successMsg}>
          🎉 Downloaded: {lastFile}
        </div>
      )}
    </div>
  );
};

export default App;