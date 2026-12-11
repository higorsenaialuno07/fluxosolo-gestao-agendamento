import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  UserPlus,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const AVATAR_COLORS = ['#2563EB', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899'];

export default function SkillsView() {
  const { db, toggleProfessionalSkill, addProfessional } = useStore();
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [level, setLevel] = useState('Especialista');
  const [color, setColor] = useState('#2563EB');
  const [tagsText, setTagsText] = useState('');
  const [selectedSkills, setSelectedSkills] = useState(db.services.map((s) => s.id));

  const uncoveredServices = db.services.filter(
    (srv) => !db.professionals.some((pro) => (pro.skills || []).includes(srv.id))
  );

  const toggleNewProSkill = (srvId) => {
    setSelectedSkills((prev) =>
      prev.includes(srvId) ? prev.filter((id) => id !== srvId) : [...prev, srvId]
    );
  };

  const handleCreatePro = (e) => {
    e.preventDefault();
    if (!name) return;
    addProfessional({
      name,
      role: role || 'Profissional',
      level,
      color,
      skills: selectedSkills,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setModalOpen(false);
    setName('');
    setRole('');
    setTagsText('');
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Equipe &amp; Skills (Competências)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Defina quais serviços cada profissional domina. A agenda e o link online filtram automaticamente pela skill.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-4 py-2 text-xs font-bold self-start"
        >
          <UserPlus className="h-4 w-4" /> Novo Profissional
        </button>
      </div>

      {/* Alerta de Cobertura */}
      {uncoveredServices.length > 0 && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-extrabold text-amber-900 dark:text-amber-300">
              Atenção: {uncoveredServices.length} serviço(s) sem profissional habilitado
            </p>
            <p className="text-amber-700 dark:text-amber-400 mt-0.5">
              Ative pelo menos um profissional na matriz abaixo para:{' '}
              <strong>{uncoveredServices.map((s) => s.name).join(', ')}</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Cards da Equipe */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {db.professionals.map((pro) => {
          const proSkillsCount = (pro.skills || []).length;
          return (
            <div
              key={pro.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="h-11 w-11 rounded-2xl text-white font-extrabold text-sm flex items-center justify-center shrink-0"
                    style={{ backgroundColor: pro.color }}
                  >
                    {pro.avatar}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold truncate">{pro.name}</h3>
                    <p className="text-xs text-slate-500 truncate">{pro.role}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 text-[10px] font-extrabold shrink-0">
                  <Award className="h-3 w-3" /> {pro.level || 'Especialista'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(pro.tags || []).map((tag, i) => (
                  <span
                    key={i}
                    className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">Habilitações ativas:</span>
                <span className="font-extrabold text-emerald-600">
                  {proSkillsCount} de {db.services.length} serviços
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Matriz Interativa de Competências (Skills Matrix) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-extrabold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Matriz de Skills (Profissional × Serviço)
            </h2>
            <p className="text-xs text-slate-500">
              Clique nas células para liberar ou restringir cada serviço por profissional.
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
            <Sparkles className="h-3.5 w-3.5" /> Sincronizado com Agenda &amp; Link Online
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-3 pr-4 font-bold">Serviço / Especialidade</th>
                {db.professionals.map((pro) => (
                  <th
                    key={pro.id}
                    className="py-3 px-3 text-center font-extrabold text-slate-800 dark:text-slate-200"
                  >
                    {pro.name.split(' ')[0]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {db.services.map((srv) => (
                <tr key={srv.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 pr-4">
                    <p className="font-bold">{srv.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {srv.category} • {srv.duration} min
                    </p>
                  </td>
                  {db.professionals.map((pro) => {
                    const enabled = (pro.skills || []).includes(srv.id);
                    return (
                      <td key={pro.id} className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleProfessionalSkill(pro.id, srv.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            enabled
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                              : 'bg-slate-100 text-slate-400 dark:bg-slate-800 border border-transparent hover:border-slate-300'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${enabled ? 'text-emerald-600' : 'text-slate-300'}`}
                          />
                          {enabled ? 'Habilitado' : 'Inativo'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Novo Profissional */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold">Adicionar Profissional &amp; Skills</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePro} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Thiago Silva"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Cargo / Função</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Ex: Barbeiro / Colorista"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Nível de Senioridade</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  >
                    <option value="Júnior">Júnior</option>
                    <option value="Pleno">Pleno</option>
                    <option value="Sênior">Sênior</option>
                    <option value="Especialista">Especialista</option>
                    <option value="Master">Master</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Cor na Agenda</label>
                  <div className="flex items-center gap-2 pt-1">
                    {AVATAR_COLORS.map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setColor(c)}
                        className={`h-7 w-7 rounded-full border-2 ${
                          color === c ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  Tags de Especialidade (separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Ex: Degradê, Barba Terapia, Visagismo"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1.5">Serviços Habilitados (Skills)</label>
                <div className="grid grid-cols-1 gap-1.5 max-h-36 overflow-y-auto">
                  {db.services.map((srv) => {
                    const active = selectedSkills.includes(srv.id);
                    return (
                      <button
                        type="button"
                        key={srv.id}
                        onClick={() => toggleNewProSkill(srv.id)}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs text-left ${
                          active
                            ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 font-bold'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <span>{srv.name}</span>
                        <span className="text-[11px] text-emerald-600">{active ? '✓ Ativo' : 'Inativo'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-bold">
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-5 py-2 text-xs font-bold"
                >
                  Cadastrar Profissional
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}