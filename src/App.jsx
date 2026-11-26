import React, { useState, useEffect, useCallback } from 'react';
import { PenTool, Eye } from 'lucide-react';
import Navbar from './components/Navbar/Navbar';
import Editor from './components/Editor/Editor';
import Preview from './components/Preview/Preview';
import IntroLoader from './components/IntroLoader/IntroLoader';
import Toast from './components/Toast/Toast';
import ConfirmModal from './components/ConfirmModal/ConfirmModal';
import { initialCVData, emptyCVData, normalizeCVData } from './data/sampleData';
import './App.css';

function safeReadStorage(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function safeReadCVData() {
  try {
    const saved = localStorage.getItem('minimalist_cv_data');
    if (!saved) return initialCVData;
    return normalizeCVData(JSON.parse(saved));
  } catch {
    return initialCVData;
  }
}

function App() {
  const [isLoading, setIsLoading] = useState(() => {
    try {
      return !sessionStorage.getItem('cv_studio_intro_seen');
    } catch {
      return true;
    }
  });

  const [template, setTemplate] = useState(() => safeReadStorage('minimalist_cv_layout', 'single'));
  const [themeColor, setThemeColor] = useState(() => safeReadStorage('minimalist_cv_theme', '#0f172a'));
  const [font, setFont] = useState(() => safeReadStorage('minimalist_cv_font', 'sans'));
  const [cvData, setCvData] = useState(safeReadCVData);
  const [mobileTab, setMobileTab] = useState('edit');
  const [toasts, setToasts] = useState([]);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('minimalist_cv_layout', template);
    } catch { /* ignore quota errors */ }
  }, [template]);

  useEffect(() => {
    try {
      localStorage.setItem('minimalist_cv_theme', themeColor);
    } catch { /* ignore quota errors */ }
  }, [themeColor]);

  useEffect(() => {
    try {
      localStorage.setItem('minimalist_cv_font', font);
    } catch { /* ignore quota errors */ }
  }, [font]);

  useEffect(() => {
    try {
      localStorage.setItem('minimalist_cv_data', JSON.stringify(cvData));
    } catch { /* ignore quota errors */ }
  }, [cvData]);

  const handleIntroFinish = useCallback(() => {
    try {
      sessionStorage.setItem('cv_studio_intro_seen', '1');
    } catch { /* ignore */ }
    setIsLoading(false);
  }, []);

  const handleLoadSample = () => {
    setCvData(initialCVData);
    showToast('Sample CV loaded into editor.', 'info');
  };

  const handleConfirmReset = () => {
    setCvData(emptyCVData);
    try {
      localStorage.removeItem('minimalist_cv_data');
    } catch { /* ignore */ }
    setIsResetModalOpen(false);
    showToast('All fields cleared.', 'info');
  };

  const handlePrint = () => {
    const previousTitle = document.title;
    const cleanName = (cvData.personal.fullName || 'CV').trim().replace(/[^\w\s-]/g, '');
    document.title = `${cleanName || 'CV'} - Resume`;
    window.print();
    setTimeout(() => {
      document.title = previousTitle;
    }, 250);
  };

  const handleExportJSON = () => {
    const jsonString = JSON.stringify(cvData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const downloadAnchor = document.createElement('a');
    const slug = (cvData.personal.fullName || 'cv_backup')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');
    downloadAnchor.href = url;
    downloadAnchor.download = `${slug}_cv_backup.json`;
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    URL.revokeObjectURL(url);
    showToast('CV backup exported as JSON.');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed && typeof parsed === 'object') {
          setCvData(normalizeCVData(parsed));
          showToast('CV data imported successfully!');
        } else {
          showToast('Invalid JSON structure.', 'error');
        }
      } catch {
        showToast('Invalid JSON file. Please check the file and try again.', 'error');
      }
    };
    fileReader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  return (
    <div className="app-container">
      {isLoading && <IntroLoader onFinish={handleIntroFinish} />}

      <Navbar
        onLoadSample={handleLoadSample}
        onReset={() => setIsResetModalOpen(true)}
        onPrint={handlePrint}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        currentColor={themeColor}
        onColorChange={setThemeColor}
        template={template}
        onTemplateChange={setTemplate}
        font={font}
        onFontChange={setFont}
      />

      <main className={`main-workspace show-${mobileTab}`}>
        <Editor data={cvData} onChange={setCvData} />
        <Preview data={cvData} themeColor={themeColor} template={template} font={font} />
      </main>

      {/* Mobile Bottom Tab Switcher */}
      <nav className="mobile-tab-bar" aria-label="Workspace view switcher">
        <button
          type="button"
          className={`mobile-tab-btn ${mobileTab === 'edit' ? 'active' : ''}`}
          onClick={() => setMobileTab('edit')}
        >
          <PenTool size={15} />
          <span>Edit Form</span>
        </button>
        <button
          type="button"
          className={`mobile-tab-btn ${mobileTab === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileTab('preview')}
        >
          <Eye size={15} />
          <span>View CV</span>
        </button>
      </nav>

      <Toast toasts={toasts} onDismiss={dismissToast} />

      <ConfirmModal
        isOpen={isResetModalOpen}
        title="Clear all CV fields?"
        message="This will remove all personal details, experience, education, skills, and projects from the editor and local storage."
        confirmLabel="Clear Everything"
        cancelLabel="Keep Editing"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetModalOpen(false)}
      />
    </div>
  );
}

export default App;
