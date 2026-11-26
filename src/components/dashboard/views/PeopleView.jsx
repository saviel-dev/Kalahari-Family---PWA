import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bot,
  Building2,
  Check,
  ChevronDown,
  MapPin,
  Phone,
  Plus,
  Search,
  Users,
  UserRound,
  X,
} from "lucide-react";
import SummaryMetricCard from "../ui/SummaryMetricCard";

const PERSON_STORAGE_KEY = "kalahari_people_v1";
const TEAM_STORAGE_KEY = "kalahari_teams_v1";
const CATEGORIES = [
  "Miembro del hogar",
  "Familia extendida",
  "Empleado",
  "Contratista independiente",
  "Prestador de servicios",
  "Proveedor",
  "Por confirmar",
];

const INITIAL_PEOPLE = [
  {
    id: "person-carlos-morales",
    name: "Carlos Morales",
    preferredName: "Carlos",
    category: "Miembro del hogar",
    role: "Administración y coordinación",
    departments: ["Household Operations", "Finance", "Transportation"],
    phone: "+258 84 000 1001",
    location: "Sede Kalahari",
    status: "Activo",
  },
  {
    id: "person-maria-morales",
    name: "María Morales",
    preferredName: "María",
    category: "Miembro del hogar",
    role: "Coordinación del hogar y escuela",
    departments: ["Household Operations", "School", "Purchasing"],
    phone: "+258 84 000 1002",
    location: "Sede Kalahari",
    status: "Activo",
  },
  {
    id: "person-manuel-rivas",
    name: "Manuel Rivas",
    preferredName: "Manuel",
    category: "Empleado",
    role: "Coordinación de mantenimiento y agricultura",
    departments: ["Maintenance", "Gardening & Agriculture"],
    phone: "+258 84 000 1003",
    location: "Micondo",
    status: "Activo",
  },
  {
    id: "person-abdou-diallo",
    name: "Abdou Diallo",
    preferredName: "Abdou",
    category: "Contratista independiente",
    role: "Coordinación de construcción",
    departments: ["Construction"],
    phone: "+258 84 000 1004",
    location: "Micondo",
    status: "Activo",
  },
  {
    id: "person-pedro-silva",
    name: "Pedro Silva",
    preferredName: "Pedro",
    category: "Prestador de servicios",
    role: "Mantenimiento y seguridad",
    departments: ["Maintenance", "Safety"],
    phone: "+258 84 000 1005",
    location: "Micondo",
    status: "Activo",
  },
  {
    id: "person-camila-vargas",
    name: "Camila Vargas",
    preferredName: "Camila",
    category: "Empleado",
    role: "Producción agrícola",
    departments: ["Gardening & Agriculture", "Egg Production"],
    phone: "+258 84 000 1006",
    location: "Granja Kalahari",
    status: "Activo",
  },
  {
    id: "person-juan-perez",
    name: "Juan Pérez",
    preferredName: "Juan",
    category: "Empleado",
    role: "Transporte y compras",
    departments: ["Transportation", "Purchasing"],
    phone: "+258 84 000 1007",
    location: "Sede Kalahari",
    status: "Activo",
  },
  {
    id: "person-laura-dominguez",
    name: "Laura Domínguez",
    preferredName: "Laura",
    category: "Empleado",
    role: "Administración y compras",
    departments: ["Finance", "Purchasing", "Mini Market"],
    phone: "+258 84 000 1008",
    location: "Sede Kalahari",
    status: "Activo",
  },
];

const INITIAL_TEAMS = [
  {
    id: "team-maintenance",
    name: "Equipo de mantenimiento",
    department: "Maintenance",
    leaderId: "person-manuel-rivas",
    memberIds: ["person-manuel-rivas", "person-pedro-silva"],
    responsibilities: "Mantenimiento preventivo y atención de incidencias.",
  },
  {
    id: "team-agriculture",
    name: "Equipo de agricultura",
    department: "Gardening & Agriculture",
    leaderId: "person-camila-vargas",
    memberIds: ["person-manuel-rivas", "person-camila-vargas"],
    responsibilities: "Coordinar las actividades agrícolas y de producción.",
  },
  {
    id: "team-household",
    name: "Operaciones del hogar",
    department: "Household Operations",
    leaderId: "person-carlos-morales",
    memberIds: ["person-carlos-morales", "person-maria-morales"],
    responsibilities: "Organizar las operaciones y necesidades del hogar.",
  },
];

function loadStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const inputClass =
  "w-full rounded-lg border border-[#E5DFD7] bg-white px-3 py-2.5 text-sm text-[#302923] outline-none focus:border-[#A95032] focus:ring-2 focus:ring-[#A95032]/10";
const labelClass = "block text-xs font-semibold text-[#514740] mb-1.5";

function PersonModal({ person, departments, onClose, onSave }) {
  const [form, setForm] = useState(
    person || {
      name: "",
      preferredName: "",
      category: CATEGORIES[0],
      role: "",
      departments: [],
      phone: "",
      location: "",
      status: "Activo",
    }
  );
  const [error, setError] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const toggleDepartment = (name) => {
    const selected = form.departments || [];
    update(
      "departments",
      selected.includes(name)
        ? selected.filter((item) => item !== name)
        : [...selected, name]
    );
  };

  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Ingresa el nombre completo para guardar la persona.");
      return;
    }
    onSave({ ...form, name: form.name.trim(), preferredName: form.preferredName.trim() });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="person-modal-title"
    >
      <button className="fixed inset-0 bg-[#231B18]/45" onClick={onClose} aria-label="Cerrar formulario" />
      <form onSubmit={submit} className="relative z-10 my-auto w-full max-w-xl rounded-2xl border border-[#E8E0D8] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#E8E0D8] px-5 py-4 sm:px-6">
          <div>
            <h2 id="person-modal-title" className="text-lg font-semibold text-[#302923]">
              {person ? "Editar persona" : "Añadir persona"}
            </h2>
            <p className="mt-1 text-xs text-[#81756D]">Puedes completar o actualizar los datos más adelante.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#81756D] hover:bg-[#F7F3EE]" aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
          <label className="sm:col-span-2">
            <span className={labelClass}>Nombre completo *</span>
            <input autoFocus className={inputClass} value={form.name} onChange={(event) => update("name", event.target.value)} />
          </label>
          <label>
            <span className={labelClass}>Nombre preferido</span>
            <input className={inputClass} value={form.preferredName || ""} onChange={(event) => update("preferredName", event.target.value)} />
          </label>
          <label>
            <span className={labelClass}>Categoría</span>
            <select className={inputClass} value={form.category || CATEGORIES[0]} onChange={(event) => update("category", event.target.value)}>
              {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>
            <span className={labelClass}>Función o responsabilidad</span>
            <input className={inputClass} value={form.role || ""} onChange={(event) => update("role", event.target.value)} />
          </label>
          <label>
            <span className={labelClass}>Teléfono</span>
            <input type="tel" className={inputClass} value={form.phone || ""} onChange={(event) => update("phone", event.target.value)} />
          </label>
          <label>
            <span className={labelClass}>Ubicación</span>
            <input className={inputClass} value={form.location || ""} onChange={(event) => update("location", event.target.value)} />
          </label>
          <label>
            <span className={labelClass}>Estado</span>
            <select className={inputClass} value={form.status || "Activo"} onChange={(event) => update("status", event.target.value)}>
              <option>Activo</option>
              <option>Inactivo</option>
              <option>Pendiente de confirmar</option>
            </select>
          </label>
          {departments.length > 0 && (
            <fieldset className="sm:col-span-2">
              <legend className={labelClass}>Departamentos</legend>
              <div className="grid max-h-36 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-[#E8E0D8] p-3 sm:grid-cols-2">
                {departments.map((department) => (
                  <label key={department.id} className="flex items-center gap-2 text-xs text-[#514740]">
                    <input
                      type="checkbox"
                      checked={(form.departments || []).includes(department.name)}
                      onChange={() => toggleDepartment(department.name)}
                      className="accent-[#A95032]"
                    />
                    <span>{department.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {error && <p className="sm:col-span-2 text-xs font-medium text-red-700">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8E0D8] px-5 py-4 sm:px-6">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E5DFD7] px-4 py-2 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]">Cancelar</button>
          <button type="submit" className="rounded-lg bg-[#A95032] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8F4028]">Guardar persona</button>
        </div>
      </form>
    </div>
  );
}

function TeamModal({ team, people, departments, onClose, onSave }) {
  const [form, setForm] = useState(
    team || { name: "", department: departments[0]?.name || "", leaderId: "", memberIds: [], responsibilities: "" }
  );
  const [error, setError] = useState("");
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const toggleMember = (personId) => {
    const selected = form.memberIds || [];
    const nextMembers = selected.includes(personId)
      ? selected.filter((id) => id !== personId)
      : [...selected, personId];
    setForm((current) => ({
      ...current,
      memberIds: nextMembers,
      leaderId: nextMembers.includes(current.leaderId) ? current.leaderId : "",
    }));
  };
  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.department) {
      setError("Indica el nombre del equipo y su departamento.");
      return;
    }
    if (form.leaderId && !form.memberIds.includes(form.leaderId)) {
      setError("El líder seleccionado debe formar parte del equipo.");
      return;
    }
    onSave({ ...form, name: form.name.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="team-modal-title">
      <button className="fixed inset-0 bg-[#231B18]/45" onClick={onClose} aria-label="Cerrar formulario" />
      <form onSubmit={submit} className="relative z-10 my-auto w-full max-w-xl rounded-2xl border border-[#E8E0D8] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#E8E0D8] px-5 py-4 sm:px-6">
          <div>
            <h2 id="team-modal-title" className="text-lg font-semibold text-[#302923]">{team ? "Editar equipo" : "Crear equipo"}</h2>
            <p className="mt-1 text-xs text-[#81756D]">Asigna integrantes existentes sin duplicar sus perfiles.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#81756D] hover:bg-[#F7F3EE]" aria-label="Cerrar"><X className="h-4 w-4" /></button>
        </div>
        <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
          <label className="sm:col-span-2">
            <span className={labelClass}>Nombre del equipo *</span>
            <input autoFocus className={inputClass} value={form.name} onChange={(event) => update("name", event.target.value)} />
          </label>
          <label>
            <span className={labelClass}>Departamento *</span>
            <select className={inputClass} value={form.department} onChange={(event) => update("department", event.target.value)}>
              {departments.map((department) => <option key={department.id} value={department.name}>{department.name}</option>)}
            </select>
          </label>
          <label>
            <span className={labelClass}>Líder</span>
            <select className={inputClass} value={form.leaderId || ""} onChange={(event) => update("leaderId", event.target.value)}>
              <option value="">Sin asignar</option>
              {people.filter((person) => (form.memberIds || []).includes(person.id)).map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
            </select>
          </label>
          <label className="sm:col-span-2">
            <span className={labelClass}>Responsabilidades</span>
            <textarea rows={2} className={inputClass} value={form.responsibilities || ""} onChange={(event) => update("responsibilities", event.target.value)} />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className={labelClass}>Integrantes ({(form.memberIds || []).length})</legend>
            <div className="grid max-h-40 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-[#E8E0D8] p-3 sm:grid-cols-2">
              {people.map((person) => (
                <label key={person.id} className="flex items-center gap-2 text-xs text-[#514740]">
                  <input type="checkbox" checked={(form.memberIds || []).includes(person.id)} onChange={() => toggleMember(person.id)} className="accent-[#A95032]" />
                  <span>{person.name}</span>
                </label>
              ))}
              {people.length === 0 && <p className="text-xs text-[#81756D]">Añade personas antes de asignar integrantes.</p>}
            </div>
          </fieldset>
          {error && <p className="sm:col-span-2 text-xs font-medium text-red-700">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8E0D8] px-5 py-4 sm:px-6">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E5DFD7] px-4 py-2 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]">Cancelar</button>
          <button type="submit" className="rounded-lg bg-[#A95032] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8F4028]">Guardar equipo</button>
        </div>
      </form>
    </div>
  );
}

function DepartmentModal({ department, onClose, onSave }) {
  const [name, setName] = useState(department?.name || "");
  const [manager, setManager] = useState(department?.manager || "");
  const [error, setError] = useState("");
  const submit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Ingresa el nombre del departamento.");
      return;
    }
    onSave({ ...department, name: name.trim(), manager: manager.trim() });
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-labelledby="department-modal-title">
      <button className="fixed inset-0 bg-[#231B18]/45" onClick={onClose} aria-label="Cerrar formulario" />
      <form onSubmit={submit} className="relative z-10 w-full max-w-md rounded-2xl border border-[#E8E0D8] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E8E0D8] px-5 py-4">
          <h2 id="department-modal-title" className="text-lg font-semibold text-[#302923]">{department ? "Editar departamento" : "Crear departamento"}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#81756D] hover:bg-[#F7F3EE]" aria-label="Cerrar"><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-4 px-5 py-5">
          <label className="block"><span className={labelClass}>Nombre *</span><input autoFocus className={inputClass} value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="block"><span className={labelClass}>Responsable</span><input className={inputClass} value={manager} onChange={(event) => setManager(event.target.value)} /></label>
          {error && <p className="text-xs font-medium text-red-700">{error}</p>}
        </div>
        <div className="flex justify-end gap-2 border-t border-[#E8E0D8] px-5 py-4">
          <button type="button" onClick={onClose} className="rounded-lg border border-[#E5DFD7] px-4 py-2 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]">Cancelar</button>
          <button type="submit" className="rounded-lg bg-[#A95032] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8F4028]">Guardar</button>
        </div>
      </form>
    </div>
  );
}

function PersonProfile({ person, teams, onClose, onEdit, onAskCoach }) {
  const memberships = teams.filter((team) => team.memberIds.includes(person.id));
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto p-3 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="profile-title">
      <button className="fixed inset-0 bg-[#231B18]/45" onClick={onClose} aria-label="Cerrar perfil" />
      <section className="relative z-10 my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E8E0D8] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#E8E0D8] bg-[#FAF7F3] px-5 py-5 sm:px-7">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F0E2D9] text-lg font-semibold text-[#8F4028]">{initials(person.name)}</div>
            <div>
              <h2 id="profile-title" className="text-xl font-semibold text-[#302923]">{person.name}</h2>
              {person.preferredName && <p className="mt-0.5 text-sm text-[#81756D]">Prefiere: {person.preferredName}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#6E655E]">{person.category}</span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${person.status === "Activo" ? "bg-[#E8F3EB] text-[#27804A]" : "bg-[#F5EFE7] text-[#81756D]"}`}>{person.status}</span>
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#81756D] hover:bg-white" aria-label="Cerrar perfil"><X className="h-4 w-4" /></button>
        </div>
        <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 sm:px-7">
          <div className="space-y-4">
            <div><p className="text-[11px] font-semibold uppercase tracking-wide text-[#81756D]">Función y responsabilidades</p><p className="mt-1 text-sm text-[#302923]">{person.role || "Sin información registrada"}</p></div>
            <div><p className="text-[11px] font-semibold uppercase tracking-wide text-[#81756D]">Departamentos</p><div className="mt-2 flex flex-wrap gap-1.5">{(person.departments || []).length ? person.departments.map((department) => <span key={department} className="rounded-md border border-[#E8E0D8] px-2 py-1 text-xs text-[#514740]">{department}</span>) : <p className="text-sm text-[#81756D]">Sin departamentos asignados</p>}</div></div>
          </div>
          <div className="space-y-4">
            <div><p className="text-[11px] font-semibold uppercase tracking-wide text-[#81756D]">Contacto y ubicación</p><p className="mt-1 flex items-center gap-2 text-sm text-[#302923]"><Phone className="h-3.5 w-3.5 text-[#A95032]" />{person.phone || "Teléfono no registrado"}</p><p className="mt-2 flex items-center gap-2 text-sm text-[#302923]"><MapPin className="h-3.5 w-3.5 text-[#A95032]" />{person.location || "Ubicación no registrada"}</p></div>
            <div><p className="text-[11px] font-semibold uppercase tracking-wide text-[#81756D]">Equipos</p><div className="mt-2 flex flex-wrap gap-1.5">{memberships.length ? memberships.map((team) => <span key={team.id} className="rounded-md bg-[#F7F3EE] px-2 py-1 text-xs text-[#514740]">{team.name}</span>) : <p className="text-sm text-[#81756D]">Sin equipos asignados</p>}</div></div>
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-[#E8E0D8] px-5 py-4 sm:flex-row sm:justify-between sm:px-7">
          <button type="button" onClick={() => onAskCoach(`Ayúdame a consultar la información registrada de ${person.name}.`)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E5DFD7] px-4 py-2.5 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]"><Bot className="h-4 w-4 text-[#A95032]" />Preguntar a Coach</button>
          <button type="button" onClick={onEdit} className="rounded-lg bg-[#A95032] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#8F4028]">Editar perfil</button>
        </div>
      </section>
    </div>
  );
}

export default function PeopleView({
  departments = [],
  tasks = [],
  projects = [],
  issues = [],
  onAskCoach = () => {},
  onSaveDepartment,
}) {
  const [people, setPeople] = useState(() => loadStored(PERSON_STORAGE_KEY, INITIAL_PEOPLE));
  const [teams, setTeams] = useState(() => loadStored(TEAM_STORAGE_KEY, INITIAL_TEAMS));
  const [activeTab, setActiveTab] = useState("people");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas las categorías");
  const [statusFilter, setStatusFilter] = useState("Todos los estados");
  const [departmentFilter, setDepartmentFilter] = useState("Todos los departamentos");
  const [teamFilter, setTeamFilter] = useState("Todos los equipos");
  const [locationFilter, setLocationFilter] = useState("Todas las ubicaciones");
  const [personModal, setPersonModal] = useState(null);
  const [teamModal, setTeamModal] = useState(null);
  const [departmentModal, setDepartmentModal] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    const errors = [];
    try {
      localStorage.setItem(PERSON_STORAGE_KEY, JSON.stringify(people));
    } catch (error) {
      errors.push(`personas: ${error.message}`);
    }
    try {
      localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(teams));
    } catch (error) {
      errors.push(`equipos: ${error.message}`);
    }
    setStorageError(errors.length ? `No se pudieron guardar los cambios de ${errors.join(" y ")}.` : "");
  }, [people, teams]);

  const filteredPeople = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("es");
    return people.filter((person) => {
      const searchable = [
        person.name,
        person.preferredName,
        person.category,
        person.role,
        person.location,
        ...(person.departments || []),
        ...teams.filter((team) => team.memberIds.includes(person.id)).map((team) => team.name),
      ].join(" ").toLocaleLowerCase("es");
      return (
        (!normalizedSearch || searchable.includes(normalizedSearch)) &&
        (categoryFilter === "Todas las categorías" || person.category === categoryFilter) &&
        (statusFilter === "Todos los estados" || person.status === statusFilter) &&
        (departmentFilter === "Todos los departamentos" || (person.departments || []).includes(departmentFilter)) &&
        (teamFilter === "Todos los equipos" || teams.some((team) => team.name === teamFilter && team.memberIds.includes(person.id))) &&
        (locationFilter === "Todas las ubicaciones" || person.location === locationFilter)
      );
    });
  }, [people, teams, search, categoryFilter, statusFilter, departmentFilter, teamFilter, locationFilter]);

  const activePeople = people.filter((person) => person.status === "Activo").length;
  const householdPeople = people.filter((person) => person.category === "Miembro del hogar").length;
  const servicePeople = people.filter((person) => ["Empleado", "Contratista independiente", "Prestador de servicios"].includes(person.category)).length;
  const supplierPeople = people.filter((person) => person.category === "Proveedor").length;
  const locations = [...new Set(people.map((person) => person.location).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));

  const savePerson = (form) => {
    if (form.id) {
      setPeople((current) => current.map((person) => person.id === form.id ? form : person));
    } else {
      setPeople((current) => [{ ...form, id: makeId("person") }, ...current]);
    }
    setPersonModal(null);
    setSelectedPerson(null);
  };

  const saveTeam = (form) => {
    if (form.id) {
      setTeams((current) => current.map((team) => team.id === form.id ? form : team));
    } else {
      setTeams((current) => [{ ...form, id: makeId("team") }, ...current]);
    }
    setTeamModal(null);
  };

  const saveDepartment = (department) => {
    const previousName = departmentModal?.name;
    if (previousName && previousName !== department.name) {
      setPeople((current) =>
        current.map((person) => ({
          ...person,
          departments: (person.departments || []).map((name) =>
            name === previousName ? department.name : name
          ),
        }))
      );
      setTeams((current) =>
        current.map((team) =>
          team.department === previousName
            ? { ...team, department: department.name }
            : team
        )
      );
    }
    if (onSaveDepartment) onSaveDepartment(department);
    setDepartmentModal(null);
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("Todas las categorías");
    setStatusFilter("Todos los estados");
    setDepartmentFilter("Todos los departamentos");
    setTeamFilter("Todos los equipos");
    setLocationFilter("Todas las ubicaciones");
  };

  const departmentStats = (department) => {
    const departmentName = department.name;
    return {
      members: people.filter((person) => (person.departments || []).includes(departmentName)).length,
      teams: teams.filter((team) => team.department === departmentName).length,
      projects: projects.filter((project) => project.department === departmentName && project.status !== "completado").length,
      pendingTasks: tasks.filter((task) => task.department === departmentName && task.status === "pending").length,
      criticalIssues: issues.filter((issue) => issue.department === departmentName && issue.status === "open" && issue.priority === "high").length,
    };
  };

  return (
    <main className="flex-1 w-full space-y-4 px-4 py-4 text-[#302923] sm:px-6">
      <section className="flex flex-col gap-4 rounded-xl border border-[#E8E0D8] bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="headline-font text-xl font-semibold text-[#302923] sm:text-2xl">Personas y equipos</h1>
          <p className="mt-1 text-xs text-[#81756D] sm:text-sm">Administra las personas, organiza equipos y coordina responsabilidades.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setPersonModal({})} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#A95032] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#8F4028]">
            <Plus className="h-4 w-4" /> Añadir persona
          </button>
          <button type="button" onClick={() => { setActiveTab("teams"); setTeamModal({}); }} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5DFD7] px-3.5 py-2.5 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]">
            <Users className="h-4 w-4" /> Crear equipo
          </button>
          <button type="button" onClick={() => onAskCoach("Ayúdame a organizar y consultar el directorio de personas y equipos.")} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#302923] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#514740]">
            <Bot className="h-4 w-4" /> Preguntar a Coach
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: "Total de personas", value: people.length, icon: Users, color: "text-[#A35232]" },
          { label: "Miembros del hogar", value: householdPeople, icon: UserRound, color: "text-[#2F6F4E]" },
          { label: "Trabajo y servicios", value: servicePeople, icon: Activity, color: "text-[#B45309]" },
          { label: "Proveedores", value: supplierPeople, icon: Building2, color: "text-[#2563EB]" },
          { label: "Personas activas", value: activePeople, icon: Check, color: "text-[#27804A]" },
        ].map((metric) => {
          return (
            <SummaryMetricCard key={metric.label} {...metric} />
          );
        })}
      </section>

      <section className="overflow-hidden rounded-xl border border-[#E8E0D8] bg-white">
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E8E0D8] bg-[#FAF7F3] px-3 pt-2">
          {[
            { id: "people", label: `Personas (${people.length})` },
            { id: "teams", label: `Equipos y departamentos (${teams.length} / ${departments.length})` },
          ].map((tab) => (
            <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`whitespace-nowrap border-b-2 px-4 py-3 text-xs font-semibold transition-colors ${activeTab === tab.id ? "border-[#A95032] text-[#8F4028]" : "border-transparent text-[#81756D] hover:text-[#302923]"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "people" ? (
          <div>
            <div className="space-y-2.5 border-b border-[#E8E0D8] p-4 sm:px-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="relative min-w-0 flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8E84]" />
                  <input aria-label="Buscar personas" className={`${inputClass} pl-9`} placeholder="Buscar por nombre, función, departamento, equipo o ubicación..." value={search} onChange={(event) => setSearch(event.target.value)} />
                </label>
                <div className="grid grid-cols-2 gap-2 sm:flex">
                  <label className="relative">
                    <span className="sr-only">Filtrar por categoría</span>
                    <select className={`${inputClass} appearance-none pr-8 sm:w-48`} value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                      <option>Todas las categorías</option>
                      {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#81756D]" />
                  </label>
                  <label className="relative">
                    <span className="sr-only">Filtrar por estado</span>
                    <select className={`${inputClass} appearance-none pr-8 sm:w-40`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                      <option>Todos los estados</option><option>Activo</option><option>Inactivo</option><option>Pendiente de confirmar</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#81756D]" />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <label className="relative">
                  <span className="sr-only">Filtrar por departamento</span>
                  <select className={`${inputClass} appearance-none pr-8`} value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
                    <option>Todos los departamentos</option>
                    {departments.map((department) => <option key={department.id}>{department.name}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#81756D]" />
                </label>
                <label className="relative">
                  <span className="sr-only">Filtrar por equipo</span>
                  <select className={`${inputClass} appearance-none pr-8`} value={teamFilter} onChange={(event) => setTeamFilter(event.target.value)}>
                    <option>Todos los equipos</option>
                    {teams.map((team) => <option key={team.id}>{team.name}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#81756D]" />
                </label>
                <label className="relative col-span-2 sm:col-span-1">
                  <span className="sr-only">Filtrar por ubicación</span>
                  <select className={`${inputClass} appearance-none pr-8`} value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}>
                    <option>Todas las ubicaciones</option>
                    {locations.map((location) => <option key={location}>{location}</option>)}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#81756D]" />
                </label>
              </div>
            </div>
            <div className="flex items-center justify-between px-4 py-3 sm:px-5">
              <p className="text-xs text-[#81756D]">{filteredPeople.length} {filteredPeople.length === 1 ? "persona" : "personas"}</p>
              {(search || categoryFilter !== "Todas las categorías" || statusFilter !== "Todos los estados" || departmentFilter !== "Todos los departamentos" || teamFilter !== "Todos los equipos" || locationFilter !== "Todas las ubicaciones") && <button type="button" onClick={clearFilters} className="text-xs font-semibold text-[#A95032] hover:underline">Limpiar filtros</button>}
            </div>
            {filteredPeople.length ? (
              <div className="grid gap-2.5 px-4 pb-4 sm:grid-cols-2 sm:px-5 lg:grid-cols-3">
                {filteredPeople.map((person) => {
                  const memberships = teams.filter((team) => team.memberIds.includes(person.id));
                  return (
                    <button key={person.id} type="button" onClick={() => setSelectedPerson(person)} className="group rounded-xl border border-[#E8E0D8] bg-white p-4 text-left transition-colors hover:border-[#CFA28F] hover:bg-[#FFFCF9]">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#F0E2D9] text-xs font-semibold text-[#8F4028]">{initials(person.name)}</div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="truncate text-sm font-semibold text-[#302923] group-hover:text-[#8F4028]">{person.name}</h3>
                            <span className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${person.status === "Activo" ? "bg-[#27804A]" : "bg-[#B8AEA5]"}`} title={person.status} />
                          </div>
                          <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-[#81756D]">{person.role || person.category}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-[#F7F3EE] px-2 py-1 text-[10px] font-medium text-[#6E655E]">{person.category}</span>
                        {memberships.slice(0, 1).map((team) => <span key={team.id} className="rounded-md border border-[#E8E0D8] px-2 py-1 text-[10px] text-[#6E655E]">{team.name}</span>)}
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F0EBE5] pt-3 text-[11px] text-[#81756D]">
                        <span className="flex min-w-0 items-center gap-1.5 truncate"><MapPin className="h-3 w-3 flex-shrink-0" />{person.location || "Ubicación pendiente"}</span>
                        <span className="truncate">{(person.departments || [])[0] || "Sin departamento"}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="px-5 py-14 text-center">
                <Users className="mx-auto h-8 w-8 text-[#C8BFB5]" />
                <h3 className="mt-3 text-sm font-semibold text-[#514740]">{people.length ? "No encontramos coincidencias" : "Aún no hay personas"}</h3>
                <p className="mt-1 text-xs text-[#81756D]">{people.length ? "Prueba con otros términos o limpia los filtros." : "Añade una persona para empezar a organizar el directorio."}</p>
                {people.length ? <button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-[#A95032]">Limpiar filtros</button> : <button type="button" onClick={() => setPersonModal({})} className="mt-3 text-xs font-semibold text-[#A95032]">Añadir primera persona</button>}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6 p-4 sm:p-5">
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div><h2 className="text-sm font-semibold text-[#302923]">Equipos de trabajo</h2><p className="mt-0.5 text-xs text-[#81756D]">Organiza integrantes y responsabilidades por departamento.</p></div>
                <button type="button" onClick={() => setTeamModal({})} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD7] px-3 py-2 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]"><Plus className="h-3.5 w-3.5" /> Crear equipo</button>
              </div>
              {teams.length ? (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {teams.map((team) => {
                    const leader = people.find((person) => person.id === team.leaderId);
                    return (
                      <article key={team.id} className="rounded-xl border border-[#E8E0D8] bg-white p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-2.5">
                            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#F5E8DF] text-[#A95032]"><Users className="h-4 w-4" /></div>
                            <div className="min-w-0"><h3 className="truncate text-sm font-semibold text-[#302923]">{team.name}</h3><p className="mt-0.5 truncate text-xs text-[#81756D]">{team.department}</p></div>
                          </div>
                          <button type="button" onClick={() => setTeamModal(team)} className="rounded-md px-2 py-1 text-[11px] font-semibold text-[#A95032] hover:bg-[#FAF7F3]">Editar</button>
                        </div>
                        <p className="mt-3 min-h-8 text-xs leading-4 text-[#6E655E]">{team.responsibilities || "Sin responsabilidades registradas."}</p>
                        <div className="mt-3 flex items-center justify-between border-t border-[#F0EBE5] pt-3 text-xs text-[#81756D]">
                          <span>{team.memberIds.length} {team.memberIds.length === 1 ? "integrante" : "integrantes"}</span>
                          <span>{leader ? `Líder: ${leader.preferredName || leader.name}` : "Sin líder"}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {team.memberIds.slice(0, 5).map((id) => {
                            const member = people.find((person) => person.id === id);
                            return member ? <span key={id} title={member.name} className="flex h-7 w-7 items-center justify-center rounded-full border border-white bg-[#F0E2D9] text-[9px] font-semibold text-[#8F4028]">{initials(member.name)}</span> : null;
                          })}
                          {team.memberIds.length > 5 && <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F7F3EE] text-[9px] font-semibold text-[#6E655E]">+{team.memberIds.length - 5}</span>}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : <p className="rounded-lg border border-dashed border-[#D8CFC5] px-4 py-8 text-center text-xs text-[#81756D]">Todavía no hay equipos. Crea uno para empezar.</p>}
            </section>

            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div><h2 className="text-sm font-semibold text-[#302923]">Departamentos</h2><p className="mt-0.5 text-xs text-[#81756D]">Responsables, integrantes y actividad operativa.</p></div>
                <button type="button" onClick={() => setDepartmentModal({})} className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DFD7] px-3 py-2 text-xs font-semibold text-[#514740] hover:bg-[#F7F3EE]"><Plus className="h-3.5 w-3.5" /> Añadir departamento</button>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {departments.map((department) => {
                  const stats = departmentStats(department);
                  return (
                    <article key={department.id} className="rounded-xl border border-[#E8E0D8] bg-white p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5"><Building2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#A95032]" /><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-[#302923]">{department.name}</h3><p className="mt-1 text-xs text-[#81756D]">Responsable: {department.manager || "Sin asignar"}</p></div></div>
                        <button type="button" onClick={() => setDepartmentModal(department)} className="rounded-md px-2 py-1 text-[11px] font-semibold text-[#A95032] hover:bg-[#FAF7F3]">Editar</button>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-y-2 border-t border-[#F0EBE5] pt-3 text-[11px] text-[#81756D]">
                        <span>{stats.members} integrantes</span><span>{stats.teams} equipos</span>
                        <span>{stats.projects} proyectos activos</span><span>{stats.pendingTasks} tareas pendientes</span>
                        {stats.criticalIssues > 0 && <span className="col-span-2 font-semibold text-[#C83C32]">{stats.criticalIssues} incidencias críticas</span>}
                      </div>
                    </article>
                  );
                })}
                {!departments.length && <p className="col-span-full rounded-lg border border-dashed border-[#D8CFC5] px-4 py-8 text-center text-xs text-[#81756D]">No hay departamentos registrados.</p>}
              </div>
            </section>
          </div>
        )}
      </section>

      {storageError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">{storageError}</p>}
      {personModal && <PersonModal person={personModal.id ? personModal : null} departments={departments} onClose={() => setPersonModal(null)} onSave={savePerson} />}
      {teamModal && <TeamModal team={teamModal.id ? teamModal : null} people={people} departments={departments} onClose={() => setTeamModal(null)} onSave={saveTeam} />}
      {departmentModal && <DepartmentModal department={departmentModal.id ? departmentModal : null} onClose={() => setDepartmentModal(null)} onSave={saveDepartment} />}
      {selectedPerson && <PersonProfile person={selectedPerson} teams={teams} onClose={() => setSelectedPerson(null)} onEdit={() => { setPersonModal(selectedPerson); setSelectedPerson(null); }} onAskCoach={(prompt) => { setSelectedPerson(null); onAskCoach(prompt); }} />}
    </main>
  );
}
