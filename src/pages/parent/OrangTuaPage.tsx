import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Volume2,
  VolumeX,
  ArrowRight,
  Pencil,
  Trash2,
  RefreshCw,
  LogOut,
  Cloud,
  CloudOff,
  Download,
  Star,
  Clock,
} from 'lucide-react';
import { BRAND_ASSETS } from '../../constants/assets';
import { getModuleMeta, useApp } from '../../contexts/AppContext';
import { calculateAgeFromBirthYear, LEVEL_LABELS } from '../../utils/adaptive';
import { formatRupiah } from '../../utils/format';
import { BLUEPRINT_LIMITS, validateChildFormInput } from '../../utils/validation';
import type { ModuleType } from '../../types';

const AVATAR_COLORS = ['#60A5FA', '#FB923C', '#4ADE80', '#A78BFA', '#FACC15'];

const LEVEL_CARD_STYLE: Record<ModuleType, { card: string; bar: string; text: string }> = {
  membaca: {
    card: 'bg-[#EFF6FF] border-[#93C5FD] border-b-[#2563EB]',
    bar: '#2563EB',
    text: 'text-[#1D4ED8]',
  },
  menulis: {
    card: 'bg-[#FFF7ED] border-[#FDBA74] border-b-[#EA580C]',
    bar: '#EA580C',
    text: 'text-[#C2410C]',
  },
  berhitung: {
    card: 'bg-[#F0FDF4] border-[#86EFAC] border-b-[#16A34A]',
    bar: '#16A34A',
    text: 'text-[#15803D]',
  },
};

export const OrangTuaPage: React.FC = () => {
  const {
    user,
    userProfile,
    cloudSyncEnabled,
    cloudLoading,
    cloudError,
    cloudChildrenCount,
    clearCloudError,
    signOutUser,
    refreshCloudData,
    importDemoChildrenToCloud,
    childrenList,
    activeChild,
    setActiveChildId,
    addChildProfile,
    updateChildProfile,
    deleteChildProfile,
    activityLogs,
    quizHistory,
    orders,
    licenses,
    audioSettings,
    setAudioSettings,
  } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBirthYear, setNewBirthYear] = useState(2021);
  const [newColor, setNewColor] = useState(AVATAR_COLORS[0]);
  const [newGoal, setNewGoal] = useState(15);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [editingChildId, setEditingChildId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const childLogs = activityLogs.filter((l) => l.childId === activeChild.id);
  const childQuizzes = quizHistory.filter((q) => q.childId === activeChild.id);

  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateChildFormInput(newName, newBirthYear, newGoal);
    if (!check.valid) {
      setFormError(check.error || 'Periksa kembali data anak.');
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      await addChildProfile({
        displayName: newName,
        birthYear: newBirthYear,
        avatarColor: newColor,
        dailyMinutesGoal: newGoal,
      });
      setNewName('');
      setShowAddForm(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim()) return;
    await updateChildProfile(id, { displayName: editName.slice(0, BLUEPRINT_LIMITS.childNameMaxLength) });
    setEditingChildId(null);
  };

  const handleDelete = async (id: string) => {
    await deleteChildProfile(id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-5 lg:px-8 py-4 lg:py-8 space-y-4 lg:space-y-7">
      {/* Header Banner */}
      <section className="relative overflow-hidden toy-card border-[#60A5FA] border-b-[#1D4ED8] bg-[#EFF6FF] px-4 py-3 sm:p-5 lg:p-7">
        <img
          src={BRAND_ASSETS.bgPlayroom}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-white/75 via-white/50 to-transparent pointer-events-none"
        />
        <div className="relative flex flex-row items-center justify-between gap-3">
          <div className="space-y-0.5 lg:space-y-1 min-w-0">
            <p className="text-[10px] lg:text-xs font-extrabold text-[#1D4ED8] uppercase tracking-wide">
              Area Orang Tua &amp; Guru
            </p>
            <h1 className="text-lg sm:text-2xl lg:text-4xl font-extrabold text-[#1E293B] leading-tight">
              Perkembangan Belajar
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="toy-btn toy-btn-blue inline-flex items-center justify-center gap-1.5 min-h-[38px] lg:min-h-[48px] px-3.5 lg:px-6 rounded-full text-xs lg:text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 lg:w-4 lg:h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Tambah Profil</span>
            <span className="sm:hidden">Profil</span>
          </button>
        </div>
      </section>

      {/* Cloud Sync / Account Card */}
      {cloudSyncEnabled && user ? (
        <section className="toy-card bg-[#EFF6FF] border-[#93C5FD] border-b-[#2563EB] p-3.5 lg:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 lg:gap-4">
          <div className="flex items-start gap-2.5 lg:gap-3 min-w-0">
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl lg:rounded-2xl bg-white border border-[#93C5FD] flex items-center justify-center shrink-0">
              <Cloud className="w-4 h-4 lg:w-5 lg:h-5 text-[#1D4ED8]" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs lg:text-sm font-extrabold text-[#1E3A8A] truncate">
                Firebase Cloud Aktif · {userProfile?.displayName || user.displayName || 'Orang Tua'}
              </p>
              <p className="text-[11px] lg:text-xs font-semibold text-[#1D4ED8] break-all">
                {user.email} · {cloudChildrenCount} profil tersimpan
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 lg:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void refreshCloudData()}
              disabled={cloudLoading}
              className="toy-btn toy-btn-white inline-flex items-center gap-1.5 min-h-[34px] lg:min-h-[40px] px-3 lg:px-4 rounded-full text-[11px] lg:text-xs font-extrabold text-[#1D4ED8] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${cloudLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Muat Ulang</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="toy-btn toy-btn-white inline-flex items-center gap-1.5 min-h-[34px] lg:min-h-[40px] px-3 lg:px-4 rounded-full text-[11px] lg:text-xs font-extrabold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="toy-card bg-[#FFFDF7] border-[#FDE68A] border-b-[#D97706] p-3.5 lg:p-5 flex flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 lg:gap-3 min-w-0">
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl lg:rounded-2xl bg-white border border-[#FDE68A] flex items-center justify-center shrink-0">
              <CloudOff className="w-4 h-4 lg:w-5 lg:h-5 text-[#B45309]" aria-hidden="true" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs lg:text-sm font-extrabold text-[#1E293B]">Mode Lokal</p>
              <p className="text-[11px] lg:text-xs font-semibold text-[#475569] leading-snug">
                Masuk Google untuk sinkronisasi cloud Firebase.
              </p>
            </div>
          </div>
          <Link
            to="/masuk"
            className="toy-btn toy-btn-blue inline-flex items-center justify-center min-h-[36px] lg:min-h-[44px] px-3.5 lg:px-5 rounded-full text-xs lg:text-sm font-extrabold whitespace-nowrap shrink-0"
          >
            Masuk Google
          </Link>
        </section>
      )}

      {cloudError && (
        <div role="alert" className="toy-card bg-[#FFF7ED] border-[#FB923C] border-b-[#C2410C] px-4 py-3 flex items-start justify-between gap-3 text-sm font-semibold text-[#9A3412]">
          <p className="leading-relaxed">{cloudError}</p>
          <button
            type="button"
            onClick={clearCloudError}
            className="text-xs font-extrabold underline shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {cloudSyncEnabled && !cloudLoading && cloudChildrenCount === 0 && (
        <section className="toy-card bg-[#FEF9C3] border-[#FACC15] border-b-[#CA8A04] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-base font-extrabold text-[#1E293B]">Belum Ada Profil di Cloud</h2>
            <p className="text-xs font-semibold text-[#713F12]">
              Tambah profil baru atau impor profil contoh ke akun Google Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void importDemoChildrenToCloud()}
            className="toy-btn toy-btn-yellow inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-full text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Impor ke Cloud</span>
          </button>
        </section>
      )}

      {/* Add Child Profile Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddChild}
          className="toy-card bg-white border-[#93C5FD] border-b-[#2563EB] p-6 space-y-4"
        >
          <h2 className="text-lg font-extrabold text-[#1E293B]">
            {cloudSyncEnabled ? 'Profil Anak Baru (Cloud)' : 'Profil Anak Baru (Lokal)'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label htmlFor="child-name" className="flex flex-col gap-1.5 text-xs font-extrabold text-[#334155]">
              <span>Nama Panggilan (maks. {BLUEPRINT_LIMITS.childNameMaxLength})</span>
              <input
                id="child-name"
                type="text"
                maxLength={BLUEPRINT_LIMITS.childNameMaxLength}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: Aira"
                className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#CBD5E1] text-sm font-semibold bg-[#FFFDF7]"
              />
            </label>
            <label htmlFor="child-year" className="flex flex-col gap-1.5 text-xs font-extrabold text-[#334155]">
              <span>Tahun Lahir</span>
              <input
                id="child-year"
                type="number"
                value={newBirthYear}
                onChange={(e) => setNewBirthYear(Number(e.target.value))}
                min={BLUEPRINT_LIMITS.birthYearMin}
                max={BLUEPRINT_LIMITS.birthYearMax}
                className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#CBD5E1] text-sm font-semibold tabular-nums bg-[#FFFDF7]"
              />
            </label>
            <label htmlFor="child-goal" className="flex flex-col gap-1.5 text-xs font-extrabold text-[#334155]">
              <span>Target (menit/hari)</span>
              <input
                id="child-goal"
                type="number"
                value={newGoal}
                onChange={(e) => setNewGoal(Number(e.target.value))}
                min={BLUEPRINT_LIMITS.dailyGoalMin}
                max={BLUEPRINT_LIMITS.dailyGoalMax}
                className="w-full min-h-[44px] px-3.5 rounded-xl border-2 border-[#CBD5E1] text-sm font-semibold tabular-nums bg-[#FFFDF7]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-extrabold text-[#334155]">Warna Avatar:</span>
            {AVATAR_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewColor(c)}
                aria-label={`Pilih warna ${c}`}
                className={`w-9 h-9 rounded-full border-2 border-white shadow cursor-pointer ${
                  newColor === c ? 'ring-2 ring-offset-2 ring-[#1E293B]' : ''
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          {formError && <p className="text-xs font-extrabold text-[#C2410C]">{formError}</p>}

          <div className="flex gap-2.5">
            <button
              type="submit"
              disabled={saving}
              className="toy-btn toy-btn-blue min-h-[44px] px-6 rounded-full text-sm font-extrabold cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="toy-btn toy-btn-white min-h-[44px] px-5 rounded-full text-sm font-extrabold cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Child Profile Switcher */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-5">
        {childrenList.map((child) => {
          const isSelected = child.id === activeChild.id;
          const isEditing = editingChildId === child.id;
          const isConfirmDelete = confirmDeleteId === child.id;
          const canDelete = cloudSyncEnabled && cloudChildrenCount > 0 ? true : childrenList.length > 1;
          return (
            <div
              key={child.id}
              className={`toy-card p-3.5 lg:p-5 transition-transform duration-150 ${
                isSelected
                  ? 'bg-[#EFF6FF] border-[#60A5FA] border-b-[#1D4ED8]'
                  : 'bg-white border-[#CBD5E1] border-b-[#94A3B8]'
              }`}
            >
              <div className="flex items-center gap-3 lg:gap-3.5">
                <div
                  className="w-11 h-11 lg:w-14 lg:h-14 rounded-full border-[3px] lg:border-4 border-white shadow-md flex items-center justify-center text-white font-extrabold text-lg lg:text-2xl shrink-0"
                  style={{ backgroundColor: child.avatarColor }}
                >
                  {child.avatarInitial}
                </div>
                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.childNameMaxLength}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Ubah nama anak"
                        className="w-full px-2.5 py-1 rounded-lg border-2 border-[#93C5FD] bg-white text-sm font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveEdit(child.id)}
                        className="px-3 py-1 rounded-lg bg-[#1D4ED8] text-white text-xs font-extrabold cursor-pointer"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <h2 className="text-base lg:text-lg font-extrabold text-[#1E293B] truncate">{child.displayName}</h2>
                  )}
                  <div className="mt-0.5 lg:mt-1 flex flex-wrap items-center gap-2 text-[11px] lg:text-xs font-bold text-[#475569] tabular-nums">
                    <span>~{calculateAgeFromBirthYear(child.birthYear)} th</span>
                    <span className="inline-flex items-center gap-0.5 text-[#A16207]">
                      <Star className="w-3 h-3 lg:w-3.5 lg:h-3.5 fill-[#FACC15] text-[#CA8A04]" aria-hidden="true" />
                      {child.stars}
                    </span>
                    <span className="inline-flex items-center gap-0.5">
                      <Clock className="w-3 h-3 lg:w-3.5 lg:h-3.5" aria-hidden="true" />
                      {child.totalMinutes}m
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 lg:mt-4 pt-2.5 lg:pt-3 border-t-2 border-white/75 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveChildId(child.id)}
                  className={`text-[11px] lg:text-xs font-extrabold cursor-pointer ${
                    isSelected ? 'text-[#1D4ED8]' : 'text-[#475569] hover:text-[#1D4ED8]'
                  }`}
                >
                  {isSelected ? 'Aktif Dipantau' : 'Pilih Profil'}
                </button>
                <div className="flex items-center gap-2.5 lg:gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingChildId(child.id);
                      setEditName(child.displayName);
                    }}
                    aria-label={`Ubah nama ${child.displayName}`}
                    className="inline-flex items-center gap-1 text-[11px] lg:text-xs font-extrabold text-[#64748B] hover:text-[#1E293B] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  {canDelete && !isConfirmDelete && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(child.id)}
                      aria-label={`Hapus profil ${child.displayName}`}
                      className="inline-flex items-center gap-1 text-xs font-extrabold text-[#94A3B8] hover:text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {isConfirmDelete && (
                <div className="mt-2.5 pt-2.5 border-t border-[#FECACA] flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-[#991B1B]">Hapus {child.displayName}?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleDelete(child.id)}
                      className="px-3 py-1 rounded-full bg-[#DC2626] text-white font-extrabold cursor-pointer"
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1 rounded-full border border-[#CBD5E1] bg-white text-[#334155] font-extrabold cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Independent Module Levels */}
      <section className="space-y-3 lg:space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">
            Level {activeChild.displayName}
          </h2>
          <Link to="/belajar" className="inline-flex items-center gap-1 text-xs lg:text-sm font-extrabold text-[#1D4ED8] hover:underline">
            <span>Ruang Anak</span>
            <ArrowRight className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-5">
          {(['membaca', 'menulis', 'berhitung'] as ModuleType[]).map((mod) => {
            const meta = getModuleMeta(mod);
            const lvl = activeChild.levels[mod];
            const st = LEVEL_CARD_STYLE[mod];
            return (
              <div key={mod} className={`toy-card ${st.card} p-3.5 lg:p-5 space-y-2 lg:space-y-3`}>
                <div className="flex items-center justify-between">
                  <h3 className={`text-base lg:text-lg font-extrabold ${st.text}`}>{meta.label}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-[11px] lg:text-xs font-extrabold text-[#1E293B] tabular-nums shadow-sm">
                    Lv {lvl} / 5
                  </span>
                </div>
                <div className="w-full h-2.5 lg:h-3.5 rounded-full bg-white/90 overflow-hidden border border-white shadow-inner">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${(lvl / 5) * 100}%`, backgroundColor: st.bar }}
                  />
                </div>
                <p className="text-[11px] lg:text-xs font-semibold text-[#475569] leading-relaxed">
                  {LEVEL_LABELS[lvl]?.summary}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Audio Settings & Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7">
        <section className="lg:col-span-7 space-y-3 lg:space-y-4">
          <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-[#1E293B]">Aktivitas Terakhir</h2>
          <div className="toy-card bg-white border-[#CBD5E1] border-b-[#94A3B8] divide-y divide-[#F1F5F9]">
            {childLogs.length === 0 ? (
              <p className="p-4 lg:p-6 text-xs lg:text-sm font-semibold text-[#64748B]">Belum ada aktivitas tercatat.</p>
            ) : (
              childLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="p-3 lg:p-4 flex items-center justify-between gap-2.5 text-xs lg:text-sm">
                  <div className="min-w-0">
                    <p className="font-extrabold text-[#1E293B] truncate">{log.activityTitle}</p>
                    <p className="text-[11px] lg:text-xs font-semibold text-[#64748B] tabular-nums">
                      {getModuleMeta(log.moduleType).label} · {log.minutesSpent} mnt · {log.timestamp}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[10px] lg:text-xs font-extrabold text-[#15803D] shrink-0">
                    {log.resultLabel}
                  </span>
                </div>
              ))
            )}
          </div>

          {childQuizzes.length > 0 && (
            <div className="toy-card bg-[#FEF9C3] border-[#FACC15] border-b-[#CA8A04] p-3.5 lg:p-5 space-y-1">
              <h3 className="text-xs lg:text-sm font-extrabold text-[#713F12]">Rekomendasi Terbaru</h3>
              <p className="text-xs lg:text-sm font-semibold text-[#422006] leading-relaxed">{childQuizzes[0].reason}</p>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 space-y-3.5 lg:space-y-5">
          {/* Audio Control Card */}
          <div className="toy-card bg-white border-[#93C5FD] border-b-[#2563EB] p-3.5 lg:p-5 space-y-3 lg:space-y-4">
            <h2 className="text-base lg:text-lg font-extrabold text-[#1E293B]">Audio Indonesia</h2>
            <button
              type="button"
              onClick={() => setAudioSettings({ enabled: !audioSettings.enabled })}
              className={`toy-btn w-full inline-flex items-center justify-center gap-2 min-h-[38px] lg:min-h-[46px] rounded-full text-xs lg:text-sm font-extrabold cursor-pointer ${
                audioSettings.enabled ? 'toy-btn-blue' : 'toy-btn-white'
              }`}
            >
              {audioSettings.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{audioSettings.enabled ? 'Audio Aktif' : 'Audio Dimatikan'}</span>
            </button>

            <div className="space-y-1.5">
              <label htmlFor="speech-rate" className="flex justify-between text-xs font-extrabold text-[#475569]">
                <span>Kecepatan Bicara</span>
                <span className="tabular-nums">{audioSettings.rate.toFixed(2)}x</span>
              </label>
              <input
                id="speech-rate"
                type="range"
                min={0.6}
                max={1.2}
                step={0.05}
                value={audioSettings.rate}
                onChange={(e) => setAudioSettings({ rate: Number(e.target.value) })}
                className="w-full accent-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="speech-vol" className="flex justify-between text-xs font-extrabold text-[#475569]">
                <span>Volume Suara</span>
                <span className="tabular-nums">{Math.round(audioSettings.volume * 100)}%</span>
              </label>
              <input
                id="speech-vol"
                type="range"
                min={0.2}
                max={1}
                step={0.1}
                value={audioSettings.volume}
                onChange={(e) => setAudioSettings({ volume: Number(e.target.value) })}
                className="w-full accent-[#2563EB]"
              />
            </div>
          </div>

          {/* Active Licenses & Downloads */}
          <div className="toy-card bg-white border-[#86EFAC] border-b-[#16A34A] p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-[#1E293B]">Lisensi &amp; Lembar Kerja</h2>
            {licenses.length === 0 ? (
              <p className="text-sm font-semibold text-[#64748B]">
                Belum ada lisensi. Ambil{' '}
                <Link to="/toko/calistung-free" className="font-extrabold text-[#1D4ED8] hover:underline">
                  CALISTUNG Free
                </Link>{' '}
                di Toko.
              </p>
            ) : (
              <ul className="divide-y divide-[#F1F5F9] text-sm">
                {licenses.map((lic) => (
                  <li key={lic.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-[#1E293B]">{lic.productTitle}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[11px] font-extrabold text-[#15803D] capitalize">
                        {lic.status}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-[#64748B]">{lic.code}</p>
                    {lic.downloadUrl && (
                      <a
                        href={lic.downloadUrl}
                        download
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1D4ED8] hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Unduh Lembar Kerja</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Orders & Owned Products */}
          <div className="toy-card bg-white border-[#CBD5E1] border-b-[#94A3B8] p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-[#1E293B]">Riwayat Transaksi</h2>
            <ul className="divide-y divide-[#F1F5F9] text-sm">
              {orders.map((ord) => (
                <li key={ord.id} className="py-3 space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-extrabold text-[#1E293B] tabular-nums truncate">{ord.id}</span>
                    <span className="font-extrabold text-[#1D4ED8] tabular-nums shrink-0">{formatRupiah(ord.totalAmount)}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#475569]">{ord.productTitles.join(', ')}</p>
                  <p className="text-[11px] font-semibold text-[#64748B]">
                    {ord.createdAt} · {ord.paymentGateway} ·{' '}
                    <span className="font-extrabold">
                      {ord.status === 'lunas'
                        ? 'Lunas'
                        : ord.status === 'menunggu_pembayaran'
                          ? 'Menunggu Pembayaran'
                          : ord.status === 'gagal'
                            ? 'Gagal'
                            : 'Demo Lokal'}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <p className="text-center text-xs font-semibold text-[#64748B]">
        Pembayaran berbayar menunggu verifikasi webhook Midtrans/Xendit. Paket gratis langsung aktif.
      </p>
    </div>
  );
};
