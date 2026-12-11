import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PenTool, Eye } from 'lucide-react';
import Navbar from './components/Navbar/Navbar';
import Editor from './components/Editor/Editor';
import Preview from './components/Preview/Preview';
import IntroLoader from './components/IntroLoader/IntroLoader';
import Toast from './components/Toast/Toast';
import ConfirmModal from './components/ConfirmModal/ConfirmModal';
import TrackPickerModal from './components/TrackPickerModal/TrackPickerModal';
import CVManagerModal from './components/CVManagerModal/CVManagerModal';
import { getTrackConfig } from './data/careerTracks';
import {
  PROFILES_STORAGE_KEY,
  ACTIVE_PROFILE_KEY,
  emptyCVData,
  normalizeCVData,
  createProfileFromTrack,
  loadInitialProfiles
} from './data/sampleData';
import './App.css';

function App() {
  const initialStore = useMemo(() => loadInitialProfiles(), []);

  const [isLoading, setIsLoading] = useState(() => {
    try {
      return !sessionStorage.getItem('cv_studio_intro_seen');
    } catch {
      return true;
    }
  });

  const [workspaceTheme, setWorkspaceTheme] = useState(() => {
    try {
      return localStorage.getItem('cv_studio_theme_mode') || 'light';
    } catch {
      return 'light';
    }
  });

  const [profiles, setProfiles] = useState(initialStore.profiles);
  const [activeProfileId, setActiveProfileId] = useState(initialStore.activeId);
  const [mobileTab, setMobileTab] = useState('edit');
  const [toasts, setToasts] = useState([]);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isCVManagerOpen, setIsCVManagerOpen] = useState(false);
  const [trackPickerState, setTrackPickerState] = useState({
    isOpen: initialStore.isFirstVisit,
    mode: 'onboarding' // 'onboarding' | 'create' | 'switch'
  });

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0],
    [profiles, activeProfileId]
  );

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

  // Persist workspace theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', workspaceTheme);
    try {
      localStorage.setItem('cv_studio_theme_mode', workspaceTheme);
    } catch { /* ignore */ }
  }, [workspaceTheme]);

  // Persist profiles & active id
  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
      localStorage.setItem(ACTIVE_PROFILE_KEY, activeProfileId);
    } catch { /* ignore quota errors */ }
  }, [profiles, activeProfileId]);

  const updateActiveProfile = useCallback(
    (updater) => {
      setProfiles((prev) =>
        prev.map((p) => {
          if (p.id !== activeProfile.id) return p;
          const next = typeof updater === 'function' ? updater(p) : { ...p, ...updater };
          return { ...next, updatedAt: Date.now() };
        })
      );
    },
    [activeProfile.id]
  );

  const handleIntroFinish = useCallback(() => {
    try {
      sessionStorage.setItem('cv_studio_intro_seen', '1');
    } catch { /* ignore */ }
    setIsLoading(false);
  }, []);

  // Track picker selection handler
  const handleSelectTrack = (trackId, { useSample, customName } = {}) => {
    const track = getTrackConfig(trackId);
    const { mode } = trackPickerState;

    if (mode === 'create') {
      const created = createProfileFromTrack(trackId, { useSample, customName });
      setProfiles((prev) => [created, ...prev]);
      setActiveProfileId(created.id);
      showToast(`Created "${created.name}" (${track.name} track).`);
    } else {
      // 'onboarding' or 'switch': adapt current active CV to selected track
      updateActiveProfile((prev) => {
        const nextData = useSample
          ? normalizeCVData(JSON.parse(JSON.stringify(track.sampleData)))
          : {
              ...prev.data,
              personal: {
                ...prev.data.personal,
                showPhoto: track.defaultShowPhoto
              }
            };
        return {
          ...prev,
          name: mode === 'onboarding' ? customName || `${track.shortName} CV` : prev.name,
          trackId: track.id,
          template: track.defaultTemplate,
          themeColor: track.defaultColor,
          font: track.defaultFont,
          sectionOrder: [...track.defaultSectionOrder],
          hiddenSections: [...track.defaultHiddenSections],
          data: nextData
        };
      });
      showToast(`Switched to ${track.name} track!`);
    }

    setTrackPickerState({ isOpen: false, mode: 'switch' });
  };

  // Multi-CV Manager handlers
  const handleRenameProfile = (id, newName) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, name: trimmed, updatedAt: Date.now() } : p)));
    showToast('CV renamed.', 'info');
  };

  const handleDuplicateProfile = (id) => {
    const source = profiles.find((p) => p.id === id);
    if (!source) return;
    const copy = {
      ...JSON.parse(JSON.stringify(source)),
      id: `cv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${source.name} (Copy)`,
      updatedAt: Date.now()
    };
    setProfiles((prev) => [copy, ...prev]);
    setActiveProfileId(copy.id);
    showToast(`Duplicated "${source.name}".`);
  };

  const handleDeleteProfile = (id) => {
    if (profiles.length <= 1) {
      showToast('You need to keep at least one CV profile.', 'error');
      return;
    }
    const remaining = profiles.filter((p) => p.id !== id);
    setProfiles(remaining);
    if (activeProfileId === id) {
      setActiveProfileId(remaining[0].id);
    }
    showToast('CV deleted.', 'info');
  };

  const handleLoadSample = () => {
    const track = getTrackConfig(activeProfile.trackId);
    updateActiveProfile({
      data: normalizeCVData(JSON.parse(JSON.stringify(track.sampleData))),
      sectionOrder: [...track.defaultSectionOrder],
      hiddenSections: [...track.defaultHiddenSections]
    });
    showToast(`Loaded ${track.name} sample data.`, 'info');
  };

  const handleConfirmReset = () => {
    const track = getTrackConfig(activeProfile.trackId);
    updateActiveProfile({
      data: normalizeCVData({
        ...emptyCVData,
        personal: { ...emptyCVData.personal, showPhoto: track.defaultShowPhoto }
      })
    });
    setIsResetModalOpen(false);
    showToast('All fields cleared for this CV.', 'info');
  };

  const handlePrint = () => {
    const previousTitle = document.title;
    const cleanName = (activeProfile.data.personal.fullName || activeProfile.name || 'CV')
      .trim()
      .replace(/[^\w\s-]/g, '');
    document.title = `${cleanName || 'CV'} - Resume`;
    showToast('Tip: Select "Save as PDF" in the print dialog to download.', 'info');
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.title = previousTitle;
      }, 250);
    }, 80);
  };

  const handleExportDocx = async () => {
    try {
      const { exportProfileToDocx } = await import('./utils/exportDocx');
      await exportProfileToDocx(activeProfile);
      showToast('Word (.docx) resume downloaded!');
    } catch {
      showToast('Could not generate Word file. Please try again.', 'error');
    }
  };

  const handleExportJSON = () => {
    const payload = {
      version: 2,
      profile: {
        name: activeProfile.name,
        trackId: activeProfile.trackId,
        template: activeProfile.template,
        themeColor: activeProfile.themeColor,
        font: activeProfile.font,
        density: activeProfile.density || 'normal',
        sectionOrder: activeProfile.sectionOrder,
        hiddenSections: activeProfile.hiddenSections
      },
      ...activeProfile.data
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const slug = (activeProfile.data.personal.fullName || activeProfile.name || 'cv_backup')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');
    anchor.href = url;
    anchor.download = `${slug}_cv_backup.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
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
          const importedMeta = parsed.profile || {};
          updateActiveProfile((prev) => ({
            ...prev,
            trackId: importedMeta.trackId || prev.trackId,
            template: importedMeta.template || prev.template,
            themeColor: importedMeta.themeColor || prev.themeColor,
            font: importedMeta.font || prev.font,
            density: importedMeta.density || prev.density || 'normal',
            sectionOrder: Array.isArray(importedMeta.sectionOrder) ? importedMeta.sectionOrder : prev.sectionOrder,
            hiddenSections: Array.isArray(importedMeta.hiddenSections) ? importedMeta.hiddenSections : prev.hiddenSections,
            data: normalizeCVData(parsed)
          }));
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
        activeProfile={activeProfile}
        profilesCount={profiles.length}
        onOpenCVManager={() => setIsCVManagerOpen(true)}
        onOpenTrackPicker={() => setTrackPickerState({ isOpen: true, mode: 'switch' })}
        onLoadSample={handleLoadSample}
        onReset={() => setIsResetModalOpen(true)}
        onPrint={handlePrint}
        onExportDocx={handleExportDocx}
        onExportJSON={handleExportJSON}
        onImportJSON={handleImportJSON}
        currentColor={activeProfile.themeColor}
        onColorChange={(themeColor) => updateActiveProfile({ themeColor })}
        template={activeProfile.template}
        onTemplateChange={(template) => updateActiveProfile({ template })}
        font={activeProfile.font}
        onFontChange={(font) => updateActiveProfile({ font })}
        density={activeProfile.density || 'normal'}
        onDensityChange={(density) => updateActiveProfile({ density })}
        workspaceTheme={workspaceTheme}
        onToggleWorkspaceTheme={() => setWorkspaceTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <main className={`main-workspace show-${mobileTab}`}>
        <Editor
          profile={activeProfile}
          onChangeData={(data) => updateActiveProfile({ data })}
          onChangeHiddenSections={(hiddenSections) => updateActiveProfile({ hiddenSections })}
          onOpenTrackPicker={() => setTrackPickerState({ isOpen: true, mode: 'switch' })}
          onNotify={showToast}
        />
        <Preview profile={activeProfile} />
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
        title="Clear all fields in this CV?"
        message={`This will clear all personal details, experience, education, and sections inside "${activeProfile.name}". Your other saved CVs will not be affected.`}
        confirmLabel="Clear Everything"
        cancelLabel="Keep Editing"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetModalOpen(false)}
      />

      <TrackPickerModal
        isOpen={!isLoading && trackPickerState.isOpen}
        mode={trackPickerState.mode}
        currentTrackId={activeProfile.trackId}
        onSelect={handleSelectTrack}
        onClose={() => setTrackPickerState({ isOpen: false, mode: 'switch' })}
      />

      <CVManagerModal
        isOpen={isCVManagerOpen}
        profiles={profiles}
        activeProfileId={activeProfile.id}
        onSelect={(id) => {
          setActiveProfileId(id);
          setIsCVManagerOpen(false);
        }}
        onCreateNew={() => {
          setIsCVManagerOpen(false);
          setTrackPickerState({ isOpen: true, mode: 'create' });
        }}
        onRename={handleRenameProfile}
        onDuplicate={handleDuplicateProfile}
        onDelete={handleDeleteProfile}
        onClose={() => setIsCVManagerOpen(false)}
      />
    </div>
  );
}

export default App;
