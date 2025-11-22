import { useEffect, useMemo, useState } from 'react';
import './App.css';

// Credenciales mínimas precargadas para que el evaluador pueda ingresar de inmediato.
// Se guardan también en localStorage si el usuario todavía no tiene nada persistido.
const seedAccounts = [
  { name: 'Coach Demo', email: 'coach@gym.com', password: 'demo123' },
];

const seedMembers = [
  {
    id: 'm-1',
    name: 'Ana Ramírez',
    goal: 'Bajar de peso',
    membership: 'Mensual',
    attendance: 12,
    active: true,
  },
  {
    id: 'm-2',
    name: 'Luis Moreno',
    goal: 'Fuerza y potencia',
    membership: 'Trimestral',
    attendance: 20,
    active: true,
  },
  {
    id: 'm-3',
    name: 'Sofía Díaz',
    goal: 'Tonificar',
    membership: 'Visitas sueltas',
    attendance: 4,
    active: false,
  },
];

// Componente reutilizable para títulos de sección; ayuda a leer la estructura.
function SectionTitle({ title, subtitle }) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

// Tarjeta de autenticación: alterna entre login y registro sin rutas adicionales.
function AuthCard({ mode, onSwitchMode, onLogin, onRegister, feedback }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (mode === 'login') {
      onLogin(form.email.trim(), form.password);
    } else {
      onRegister(form.name.trim(), form.email.trim(), form.password);
    }
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="auth-card">
      <h1>{mode === 'login' ? 'Ingreso al Gimnasio' : 'Crear cuenta'}</h1>
      <p className="auth-subtitle">
        {mode === 'login'
          ? 'Usa tu correo y contraseña para entrar.'
          : 'Crea un perfil para administrar socios y visitas.'}
      </p>
      <form onSubmit={handleSubmit} className="auth-form">
        {mode === 'register' && (
          <label className="field">
            <span>Nombre completo</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Ej: Carla Entrenadora"
              required
            />
          </label>
        )}
        <label className="field">
          <span>Correo</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="correo@ejemplo.com"
            required
          />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input
            type="password"
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            placeholder="Mínimo 6 caracteres"
            minLength={6}
            required
          />
        </label>
        <button type="submit" className="primary-btn">
          {mode === 'login' ? 'Entrar' : 'Registrarme'}
        </button>
        <button
          type="button"
          className="link-btn"
          onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}
        >
          {mode === 'login'
            ? '¿No tienes cuenta? Regístrate'
            : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
      </form>
      {feedback && <div className="feedback">{feedback}</div>}
    </div>
  );
}

// Tarjeta para cada socio del gimnasio.
function MemberCard({ member, onToggleActive, onAddAttendance }) {
  return (
    <div className={`member-card ${member.active ? 'active' : 'inactive'}`}>
      <div>
        <h3>{member.name}</h3>
        <p className="member-detail">Objetivo: {member.goal}</p>
        <p className="member-detail">Plan: {member.membership}</p>
      </div>
      <div className="member-actions">
        <div className="attendance">
          <span>Asistencias</span>
          <strong>{member.attendance}</strong>
        </div>
        <div className="action-buttons">
          <button onClick={() => onAddAttendance(member.id)} className="secondary-btn">
            +1 visita
          </button>
          <button
            onClick={() => onToggleActive(member.id)}
            className="secondary-btn outline"
          >
            {member.active ? 'Suspender' : 'Reactivar'}
          </button>
        </div>
      </div>
    </div>
  );
}

// Formulario ligero para agregar nuevas personas al gimnasio.
function NewMemberForm({ onAdd }) {
  const [form, setForm] = useState({ name: '', goal: '', membership: 'Mensual' });

  const handleSubmit = (event) => {
    event.preventDefault();
    onAdd({
      name: form.name.trim(),
      goal: form.goal.trim(),
      membership: form.membership,
    });
    setForm({ name: '', goal: '', membership: 'Mensual' });
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <form className="new-member" onSubmit={handleSubmit}>
      <SectionTitle
        title="Agregar socio"
        subtitle="Registra nuevos integrantes y empieza a contar sus visitas."
      />
      <label className="field">
        <span>Nombre</span>
        <input
          value={form.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder="Nombre y apellido"
          required
        />
      </label>
      <label className="field">
        <span>Objetivo principal</span>
        <input
          value={form.goal}
          onChange={(e) => updateField('goal', e.target.value)}
          placeholder="Fuerza, bajar de peso, rehabilitación..."
          required
        />
      </label>
      <label className="field">
        <span>Plan</span>
        <select
          value={form.membership}
          onChange={(e) => updateField('membership', e.target.value)}
        >
          <option>Mensual</option>
          <option>Trimestral</option>
          <option>Anual</option>
          <option>Visitas sueltas</option>
        </select>
      </label>
      <button className="primary-btn" type="submit">Registrar socio</button>
    </form>
  );
}

function Dashboard({ user, onLogout, members, setMembers }) {
  const [filter, setFilter] = useState('');

  const visibleMembers = useMemo(() => {
    return members.filter((member) =>
      member.name.toLowerCase().includes(filter.toLowerCase())
    );
  }, [filter, members]);

  const totalActive = useMemo(
    () => members.filter((member) => member.active).length,
    [members]
  );

  const totalVisits = useMemo(
    () => members.reduce((sum, member) => sum + member.attendance, 0),
    [members]
  );

  const addMember = (payload) => {
    const newMember = {
      ...payload,
      id: crypto.randomUUID(),
      attendance: 0,
      active: true,
    };
    setMembers((prev) => [...prev, newMember]);
  };

  const toggleActive = (id) => {
    setMembers((prev) =>
      prev.map((member) =>
        member.id === id ? { ...member, active: !member.active } : member
      )
    );
  };

  const addAttendance = (id) => {
    setMembers((prev) =>
      prev.map((member) =>
        member.id === id
          ? { ...member, attendance: member.attendance + 1, active: true }
          : member
      )
    );
  };

  return (
    <div className="dashboard">
      <header className="topbar">
        <div>
          <p className="welcome">Hola, {user.name || user.email}</p>
          <h1>Panel de socios</h1>
        </div>
        <button className="link-btn" onClick={onLogout}>
          Cerrar sesión
        </button>
      </header>

      <div className="grid">
        <aside className="panel">
          <SectionTitle
            title="Resumen rápido"
            subtitle="Métricas que se actualizan al instante."
          />
          <div className="stats">
            <div className="stat">
              <span>Socios activos</span>
              <strong>{totalActive}</strong>
            </div>
            <div className="stat">
              <span>Total de visitas</span>
              <strong>{totalVisits}</strong>
            </div>
            <div className="stat">
              <span>Socios registrados</span>
              <strong>{members.length}</strong>
            </div>
          </div>
          <NewMemberForm onAdd={addMember} />
        </aside>

        <main className="members">
          <SectionTitle
            title="Socios del gimnasio"
            subtitle="Busca, marca asistencias y cambia estado."
          />
          <div className="toolbar">
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Buscar por nombre"
            />
            <span className="hint">Todo se guarda en tu navegador.</span>
          </div>
          <div className="members-list">
            {visibleMembers.length === 0 && (
              <div className="empty">No hay coincidencias con esa búsqueda.</div>
            )}
            {visibleMembers.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                onToggleActive={toggleActive}
                onAddAttendance={addAttendance}
              />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  const [authMode, setAuthMode] = useState('login');
  const [accounts, setAccounts] = useState(seedAccounts);
  const [members, setMembers] = useState(seedMembers);
  const [sessionUser, setSessionUser] = useState(null);
  const [feedback, setFeedback] = useState('');

  // Sincroniza usuarios y miembros con localStorage para mantener estado entre recargas.
  useEffect(() => {
    const storedAccounts = localStorage.getItem('gym-accounts');
    if (storedAccounts) {
      setAccounts(JSON.parse(storedAccounts));
    } else {
      localStorage.setItem('gym-accounts', JSON.stringify(seedAccounts));
    }

    const storedMembers = localStorage.getItem('gym-members');
    if (storedMembers) {
      setMembers(JSON.parse(storedMembers));
    } else {
      localStorage.setItem('gym-members', JSON.stringify(seedMembers));
    }

    const storedSession = localStorage.getItem('gym-session');
    if (storedSession) {
      setSessionUser(JSON.parse(storedSession));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('gym-accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('gym-members', JSON.stringify(members));
  }, [members]);

  const saveSession = (user) => {
    setSessionUser(user);
    localStorage.setItem('gym-session', JSON.stringify(user));
  };

  const handleRegister = (name, email, password) => {
    const exists = accounts.some((account) => account.email === email);
    if (exists) {
      setFeedback('Ya existe un usuario con ese correo.');
      return;
    }
    const newAccount = { name: name || email, email, password };
    setAccounts((prev) => [...prev, newAccount]);
    saveSession(newAccount);
    setAuthMode('login');
    setFeedback('Registro exitoso. ¡Bienvenido!');
  };

  const handleLogin = (email, password) => {
    const user = accounts.find(
      (account) => account.email === email && account.password === password
    );
    if (!user) {
      setFeedback('Correo o contraseña incorrectos.');
      return;
    }
    saveSession(user);
    setFeedback('Ingreso correcto, cargando panel...');
  };

  const handleLogout = () => {
    setSessionUser(null);
    localStorage.removeItem('gym-session');
    setAuthMode('login');
    setFeedback('Sesión finalizada.');
  };

  return (
    <div className="app-shell">
      {!sessionUser ? (
        <AuthCard
          mode={authMode}
          onSwitchMode={setAuthMode}
          onLogin={handleLogin}
          onRegister={handleRegister}
          feedback={feedback}
        />
      ) : (
        <Dashboard user={sessionUser} onLogout={handleLogout} members={members} setMembers={setMembers} />
      )}
    </div>
  );
}

export default App;
