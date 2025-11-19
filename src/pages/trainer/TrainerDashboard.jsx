import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import Toast from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { navItems } from "../../config/navItems";
import { useClients } from "../../context/ClientsContext";
import { createClient, deleteClient } from "../../services/clientService";
import {
  createWorkout,
  fetchWorkouts,
  fetchWorkoutAssignOptions,
  assignWorkoutToClient,
  deleteWorkout,
  updateWorkout,
} from "../../services/workoutService";
import {
  createDiet,
  fetchDiets,
  fetchDietAssignOptions,
  assignDietToClient,
  deleteDietSchedule,
  updateDiet,
} from "../../services/dietService";
import ClientsSection from "./components/ClientsSection";
import WorkoutsSection from "./components/WorkoutsSection";
import DietsSection from "./components/DietsSection";
import AddClientModal from "./components/AddClientModal";
import CreateWorkoutModal from "./components/CreateWorkoutModal";
import CreateDietModal from "./components/CreateDietModal";
import AssignWorkoutModal from "./components/AssignWorkoutModal";
import AssignDietModal from "./components/AssignDietModal";

const initialWorkoutForm = {
  name: "",
  notes: "",
  exercises: [
    {
      exercise_name: "",
      sets: [{ weight: "", reps: "" }],
    },
  ],
};

const initialDietForm = {
  name: "",
  goal: "",
  meals: [{ mealName: "", quantity: "", timing: "", notes: "" }],
};

const initialAssignWorkoutModal = {
  open: false,
  loading: false,
  workout: null,
  clients: [],
  selections: {},
};

const initialAssignDietModal = {
  open: false,
  loading: false,
  diet: null,
  clients: [],
};

export default function TrainerDashboard() {
  const [toasts, setToasts] = useState([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [clientForm, setClientForm] = useState({
    username: "",
    password: "",
    fullName: "",
    age: "",
    weight: "",
    height: "",
  });
  const [creatingClient, setCreatingClient] = useState(false);

  const [workoutForm, setWorkoutForm] = useState(initialWorkoutForm);
  const [creatingWorkout, setCreatingWorkout] = useState(false);

  const [dietForm, setDietForm] = useState(initialDietForm);
  const [creatingDiet, setCreatingDiet] = useState(false);

  const [workouts, setWorkouts] = useState([]);
  const [workoutsLoading, setWorkoutsLoading] = useState(true);
  const [diets, setDiets] = useState([]);
  const [dietsLoading, setDietsLoading] = useState(true);

  const [workoutEditModal, setWorkoutEditModal] = useState({
    open: false,
    form: null,
    submitting: false,
    target: null,
  });
  const [dietEditModal, setDietEditModal] = useState({
    open: false,
    form: null,
    submitting: false,
    target: null,
  });

  const [assignWorkoutModal, setAssignWorkoutModal] = useState(
    initialAssignWorkoutModal
  );
  const [assignDietModal, setAssignDietModal] = useState(
    initialAssignDietModal
  );
  const [assigningWorkoutClientId, setAssigningWorkoutClientId] =
    useState(null);
  const [assigningDietClientId, setAssigningDietClientId] = useState(null);

  const { user, logout } = useAuth();
  const { clients, loading: clientsLoading, error, refresh } = useClients();
  const location = useLocation();
  const navigate = useNavigate();

  const trainerId = user?._id || user?.id;

  const headingLabel = useMemoizedHeading(location.pathname);
  const pushToast = useToastSetter(setToasts);

  useEffect(() => {
    if (!error) return;
    const serverMsg =
      error?.response?.data?.message ||
      error?.message ||
      "Failed to load clients";
    pushToast("error", serverMsg);
  }, [error, pushToast]);

  const showAddClient = location.pathname.startsWith("/trainer/clients/add");
  const viewingWorkouts = location.pathname.startsWith("/trainer/workouts");
  const viewingDiets = location.pathname.startsWith("/trainer/templates");
  const showCreateWorkout = location.pathname.startsWith(
    "/trainer/create-workout"
  );
  const showCreateDiet = location.pathname.startsWith("/trainer/create-diet");

  const shouldHideMain =
    showAddClient ||
    showCreateWorkout ||
    showCreateDiet ||
    assignWorkoutModal.open ||
    assignDietModal.open;

  const loadWorkouts = useCallback(async () => {
    if (!trainerId) return;
    setWorkoutsLoading(true);
    try {
      const res = await fetchWorkouts(trainerId);
      setWorkouts(Array.isArray(res?.workouts) ? res.workouts : []);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to load workouts.";
      pushToast("error", msg);
    } finally {
      setWorkoutsLoading(false);
    }
  }, [trainerId, pushToast]);

  const loadDiets = useCallback(async () => {
    if (!trainerId) return;
    setDietsLoading(true);
    try {
      const res = await fetchDiets(trainerId);
      setDiets(Array.isArray(res?.diets) ? res.diets : []);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to load diets.";
      pushToast("error", msg);
    } finally {
      setDietsLoading(false);
    }
  }, [trainerId, pushToast]);

  useEffect(() => {
    if (!trainerId) return;
    loadWorkouts();
    loadDiets();
  }, [trainerId, loadWorkouts, loadDiets]);

  const handleClientFieldChange = (field, value) => {
    setClientForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCreateClient = async (e) => {
    e?.preventDefault();
    if (!trainerId) {
      pushToast("error", "Trainer id missing. Please re-login.");
      return;
    }
    if (!clientForm.username || !clientForm.password) {
      pushToast("error", "Username and password are required.");
      return;
    }

    setCreatingClient(true);
    try {
      await createClient(trainerId, {
        username: clientForm.username,
        password: clientForm.password,
        full_name: clientForm.fullName,
        age: clientForm.age ? Number(clientForm.age) : undefined,
        weight: clientForm.weight ? Number(clientForm.weight) : undefined,
        height: clientForm.height ? Number(clientForm.height) : undefined,
      });
      await refresh();
      pushToast("success", "Client created successfully.");
      closeAddClient();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to create client.";
      pushToast("error", msg);
    } finally {
      setCreatingClient(false);
    }
  };

  const closeAddClient = () => {
    navigate("/trainer/clients", { replace: true });
    setClientForm({
      username: "",
      password: "",
      fullName: "",
      age: "",
      weight: "",
      height: "",
    });
  };

  const handleWorkoutFormChange = (field, value) => {
    setWorkoutForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleExerciseNameChange = (index, value, setForm = setWorkoutForm) => {
    setForm((prev) => {
      const exercises = prev.exercises.map((ex, idx) =>
        idx === index ? { ...ex, exercise_name: value } : ex
      );
      return { ...prev, exercises };
    });
  };

  const handleSetFieldChange = (
    exIndex,
    setIndex,
    field,
    value,
    setForm = setWorkoutForm
  ) => {
    setForm((prev) => {
      const exercises = prev.exercises.map((ex, idx) => {
        if (idx !== exIndex) return ex;
        const sets = ex.sets.map((set, sIdx) =>
          sIdx === setIndex ? { ...set, [field]: value } : set
        );
        return { ...ex, sets };
      });
      return { ...prev, exercises };
    });
  };

  const addExercise = (setForm = setWorkoutForm) => {
    setForm((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        { exercise_name: "", sets: [{ weight: "", reps: "" }] },
      ],
    }));
  };

  const removeExercise = (index, setForm = setWorkoutForm) => {
    setForm((prev) => {
      const next = prev.exercises.filter((_, idx) => idx !== index);
      return { ...prev, exercises: next.length ? next : prev.exercises };
    });
  };

  const addSet = (exIndex, setForm = setWorkoutForm) => {
    setForm((prev) => {
      const exercises = prev.exercises.map((ex, idx) =>
        idx === exIndex
          ? { ...ex, sets: [...ex.sets, { weight: "", reps: "" }] }
          : ex
      );
      return { ...prev, exercises };
    });
  };

  const removeSet = (exIndex, setIndex, setForm = setWorkoutForm) => {
    setForm((prev) => {
      const exercises = prev.exercises.map((ex, idx) => {
        if (idx !== exIndex) return ex;
        const nextSets = ex.sets.filter((_, sIdx) => sIdx !== setIndex);
        return { ...ex, sets: nextSets.length ? nextSets : ex.sets };
      });
      return { ...prev, exercises };
    });
  };

  const handleCreateWorkout = async (e) => {
    e?.preventDefault();
    if (!trainerId) {
      pushToast("error", "Trainer id missing. Please re-login.");
      return;
    }
    if (!workoutForm.name.trim()) {
      pushToast("error", "Workout name is required.");
      return;
    }
    if (workoutForm.exercises.some((ex) => !ex.exercise_name.trim())) {
      pushToast("error", "Each exercise needs a name.");
      return;
    }

    setCreatingWorkout(true);
    try {
      const response = await createWorkout(
        trainerId,
        buildWorkoutPayload(workoutForm)
      );
      await loadWorkouts();
      pushToast("success", "Workout created successfully.");

      // Close create modal
      closeCreateWorkout();

      // Open assignment modal with the newly created workout
      if (response?.workoutId) {
        const newWorkout = {
          _id: response.workoutId,
          name: workoutForm.name,
          notes: workoutForm.notes,
        };
        await openAssignWorkoutModal(newWorkout);
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to create workout.";
      pushToast("error", msg);
    } finally {
      setCreatingWorkout(false);
    }
  };

  const closeCreateWorkout = () => {
    navigate("/trainer/workouts", { replace: true });
    setWorkoutForm(initialWorkoutForm);
  };

  const openEditWorkoutModal = (workout) => {
    setWorkoutEditModal({
      open: true,
      submitting: false,
      target: workout,
      form: convertWorkoutToForm(workout),
    });
  };

  const closeEditWorkoutModal = () => {
    setWorkoutEditModal({
      open: false,
      submitting: false,
      target: null,
      form: null,
    });
  };

  const handleUpdateWorkout = async (e) => {
    e?.preventDefault();
    if (!trainerId || !workoutEditModal.target) return;
    if (!workoutEditModal.form?.name?.trim()) {
      pushToast("error", "Workout name is required.");
      return;
    }
    if (
      workoutEditModal.form.exercises.some((ex) => !ex.exercise_name.trim())
    ) {
      pushToast("error", "Each exercise needs a name.");
      return;
    }

    setWorkoutEditModal((prev) => ({ ...prev, submitting: true }));
    try {
      await updateWorkout(
        trainerId,
        workoutEditModal.target._id,
        buildWorkoutPayload(workoutEditModal.form)
      );
      await loadWorkouts();
      pushToast("success", "Workout updated successfully.");
      closeEditWorkoutModal();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to update workout.";
      pushToast("error", msg);
      setWorkoutEditModal((prev) => ({ ...prev, submitting: false }));
    }
  };

  const handleDietFormChange = (field, value) => {
    setDietForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleMealFieldChange = (idx, field, value, setForm = setDietForm) => {
    setForm((prev) => {
      const meals = prev.meals.map((meal, mealIdx) =>
        mealIdx === idx ? { ...meal, [field]: value } : meal
      );
      return { ...prev, meals };
    });
  };

  const addMeal = (setForm = setDietForm) => {
    setForm((prev) => ({
      ...prev,
      meals: [
        ...prev.meals,
        { mealName: "", quantity: "", timing: "", notes: "" },
      ],
    }));
  };

  const removeMeal = (idx, setForm = setDietForm) => {
    setForm((prev) => {
      const next = prev.meals.filter((_, mealIdx) => mealIdx !== idx);
      return { ...prev, meals: next.length ? next : prev.meals };
    });
  };

  const handleCreateDiet = async (e) => {
    e?.preventDefault();
    if (!trainerId) {
      pushToast("error", "Trainer id missing. Please re-login.");
      return;
    }
    if (!dietForm.name.trim()) {
      pushToast("error", "Diet schedule name is required.");
      return;
    }
    if (dietForm.meals.some((meal) => !meal.mealName.trim())) {
      pushToast("error", "Each meal requires a name.");
      return;
    }

    setCreatingDiet(true);
    try {
      const response = await createDiet(trainerId, buildDietPayload(dietForm));
      await loadDiets();
      pushToast("success", "Diet schedule created successfully.");

      // Close create modal
      closeCreateDiet();

      // Open assignment modal with the newly created diet
      if (response?.dietId) {
        const newDiet = {
          _id: response.dietId,
          name: dietForm.name,
          goal: dietForm.goal,
        };
        await openAssignDietModal(newDiet);
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to create diet schedule.";
      pushToast("error", msg);
    } finally {
      setCreatingDiet(false);
    }
  };
  const handleDeleteDiet = async (diet) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete diet "${diet.name}"?`
    );
    if (!confirmed) return;

    try {
      await deleteDietSchedule(trainerId, diet._id);
      pushToast("success", "Diet schedule deleted successfully.");
      await loadDiets();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to delete diet schedule.";
      pushToast("error", msg);
      console.error("Delete diet error:", err);
    }
  };

  const closeCreateDiet = () => {
    navigate("/trainer/clients", { replace: true });
    setDietForm(initialDietForm);
  };

  const openEditDietModal = (diet) => {
    setDietEditModal({
      open: true,
      submitting: false,
      target: diet,
      form: convertDietToForm(diet),
    });
  };

  const closeEditDietModal = () => {
    setDietEditModal({
      open: false,
      submitting: false,
      target: null,
      form: null,
    });
  };

  const handleUpdateDiet = async (e) => {
    e?.preventDefault();
    if (!trainerId || !dietEditModal.target) return;
    if (!dietEditModal.form?.name?.trim()) {
      pushToast("error", "Diet schedule name is required.");
      return;
    }
    if (dietEditModal.form.meals.some((meal) => !meal.mealName.trim())) {
      pushToast("error", "Each meal requires a name.");
      return;
    }

    setDietEditModal((prev) => ({ ...prev, submitting: true }));
    try {
      await updateDiet(
        trainerId,
        dietEditModal.target._id,
        buildDietPayload(dietEditModal.form)
      );
      await loadDiets();
      pushToast("success", "Diet schedule updated successfully.");
      closeEditDietModal();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to update diet.";
      pushToast("error", msg);
      setDietEditModal((prev) => ({ ...prev, submitting: false }));
    }
  };

  const fetchWorkoutAssignOptionsHandler = useCallback(
    async (workoutId) => {
      if (!trainerId || !workoutId) return;
      setAssignWorkoutModal((prev) => ({ ...prev, loading: true }));
      try {
        const res = await fetchWorkoutAssignOptions(trainerId, workoutId);
        const clients = Array.isArray(res?.clients) ? res.clients : [];
        const selections = {};
        clients.forEach((client) => {
          if (client.availableDays?.length) {
            selections[client._id] = client.availableDays[0];
          }
        });
        setAssignWorkoutModal((prev) => ({
          ...prev,
          loading: false,
          clients,
          selections,
        }));
      } catch (err) {
        setAssignWorkoutModal((prev) => ({ ...prev, loading: false }));
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Failed to load assignment options.";
        pushToast("error", msg);
      }
    },
    [trainerId, pushToast]
  );

  const openAssignWorkoutModal = async (workout) => {
    if (!trainerId) {
      pushToast("error", "Trainer id missing. Please re-login.");
      return;
    }
    setAssigningWorkoutClientId(null);
    setAssignWorkoutModal({
      ...initialAssignWorkoutModal,
      open: true,
      workout,
      loading: true,
    });
    await fetchWorkoutAssignOptionsHandler(workout._id);
  };

  const handleAssignSelection = (clientId, day) => {
    setAssignWorkoutModal((prev) => ({
      ...prev,
      selections: { ...prev.selections, [clientId]: day },
    }));
  };

  const handleAssignClientToWorkout = async (clientId) => {
    const day = assignWorkoutModal.selections[clientId];
    if (!assignWorkoutModal.workout?._id || !day) {
      pushToast("error", "Select a day before assigning.");
      return;
    }
    setAssigningWorkoutClientId(clientId);
    try {
      await assignWorkoutToClient(
        trainerId,
        assignWorkoutModal.workout._id,
        clientId,
        day
      );
      pushToast("success", "Workout assigned successfully.");
      await loadWorkouts();
      // Close the modal after successful assignment
      closeAssignWorkoutModal();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to assign workout.";
      pushToast("error", msg);
    } finally {
      setAssigningWorkoutClientId(null);
    }
  };

  const closeAssignWorkoutModal = () => {
    setAssignWorkoutModal(initialAssignWorkoutModal);
    setAssigningWorkoutClientId(null);
  };

  const fetchDietAssignOptionsHandler = useCallback(
    async (dietId) => {
      if (!trainerId || !dietId) return;
      setAssignDietModal((prev) => ({ ...prev, loading: true }));
      try {
        const res = await fetchDietAssignOptions(trainerId, dietId);
        setAssignDietModal((prev) => ({
          ...prev,
          loading: false,
          clients: Array.isArray(res?.clients) ? res.clients : [],
        }));
      } catch (err) {
        setAssignDietModal((prev) => ({ ...prev, loading: false }));
        const msg =
          err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Failed to load clients.";
        pushToast("error", msg);
      }
    },
    [trainerId, pushToast]
  );

  const openAssignDietModal = async (diet) => {
    if (!trainerId) {
      pushToast("error", "Trainer id missing. Please re-login.");
      return;
    }
    setAssigningDietClientId(null);
    setAssignDietModal({
      ...initialAssignDietModal,
      open: true,
      diet,
      loading: true,
    });
    await fetchDietAssignOptionsHandler(diet._id);
  };

  const handleAssignDietToClient = async (clientId) => {
    if (!assignDietModal.diet?._id) return;
    setAssigningDietClientId(clientId);
    try {
      await assignDietToClient(trainerId, assignDietModal.diet._id, clientId);
      pushToast("success", "Diet assigned successfully.");
      await loadDiets();
      // Close the modal after successful assignment
      closeAssignDietModal();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to assign diet.";
      pushToast("error", msg);
    } finally {
      setAssigningDietClientId(null);
    }
  };

  const closeAssignDietModal = () => {
    setAssignDietModal(initialAssignDietModal);
    setAssigningDietClientId(null);
  };

  const handleDeleteWorkout = async (workoutId) => {
    if (!trainerId || !workoutId) return;
    if (!confirm("Are you sure you want to delete this workout?")) return;
    try {
      await deleteWorkout(trainerId, workoutId);
      pushToast("success", "Workout deleted successfully.");
      await loadWorkouts();
      if (
        assignWorkoutModal.open &&
        assignWorkoutModal.workout?._id === workoutId
      ) {
        closeAssignWorkoutModal();
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to delete workout.";
      pushToast("error", msg);
    }
  };

  const handleDeleteClient = async (clientId, clientName) => {
    if (!trainerId || !clientId) return;
    if (
      !confirm(
        `Are you sure you want to remove client "${clientName}"? This action cannot be undone.`
      )
    )
      return;
    try {
      await deleteClient(trainerId, clientId);
      pushToast("success", "Client removed successfully.");
      await refresh();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to remove client.";
      pushToast("error", msg);
    }
  };

  async function handleSignOut() {
    try {
      await logout();
      navigate("/trainer-login", { replace: true });
    } catch (err) {
      pushToast("error", "Failed to sign out");
    }
  }

  const mainSection = viewingWorkouts ? (
    <WorkoutsSection
      headingLabel={headingLabel}
      workouts={workouts}
      workoutsLoading={workoutsLoading}
      onAssign={openAssignWorkoutModal}
      onDelete={handleDeleteWorkout}
      onEdit={openEditWorkoutModal}
    />
  ) : viewingDiets ? (
    <DietsSection
      headingLabel={headingLabel}
      diets={diets}
      dietsLoading={dietsLoading}
      onAssign={openAssignDietModal}
      onEdit={openEditDietModal}
      onDelete={handleDeleteDiet}
    />
  ) : (
    <ClientsSection
      headingLabel={headingLabel}
      clients={clients}
      loading={clientsLoading}
      onDelete={handleDeleteClient}
    />
  );

  return (
    <div className="min-h-screen flex bg-transparent">
      <Sidebar
        open={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-h-screen">
        <div className="flex-1 overflow-y-auto">
          <div className="sticky top-0 z-20 bg-black/20 backdrop-blur-xl border-b border-white/10">
            <Topbar
              username={user?.username || user?.name}
              onMenuToggle={() => setIsMobileSidebarOpen((s) => !s)}
              isMenuOpen={isMobileSidebarOpen}
              onSignOut={handleSignOut}
            />
          </div>
          {!shouldHideMain && (
            <main className="p-4 sm:p-6 md:p-8 pt-16 sm:pt-20 pb-20 sm:pb-40 relative z-10 min-h-[120vh]">
              <div className="max-w-7xl h-max mx-auto">{mainSection}</div>
            </main>
          )}
        </div>
      </div>

      <AddClientModal
        open={showAddClient}
        formData={clientForm}
        creating={creatingClient}
        onClose={closeAddClient}
        onChange={handleClientFieldChange}
        onSubmit={handleCreateClient}
      />

      <CreateWorkoutModal
        open={showCreateWorkout}
        form={workoutForm}
        creating={creatingWorkout}
        onClose={closeCreateWorkout}
        onFormChange={handleWorkoutFormChange}
        onExerciseNameChange={(idx, value) =>
          handleExerciseNameChange(idx, value, setWorkoutForm)
        }
        onSetFieldChange={(exIdx, setIdx, field, value) =>
          handleSetFieldChange(exIdx, setIdx, field, value, setWorkoutForm)
        }
        onAddExercise={() => addExercise(setWorkoutForm)}
        onRemoveExercise={(idx) => removeExercise(idx, setWorkoutForm)}
        onAddSet={(idx) => addSet(idx, setWorkoutForm)}
        onRemoveSet={(exIdx, setIdx) =>
          removeSet(exIdx, setIdx, setWorkoutForm)
        }
        onSubmit={handleCreateWorkout}
      />

      <CreateWorkoutModal
        open={workoutEditModal.open}
        form={workoutEditModal.form}
        creating={workoutEditModal.submitting}
        onClose={closeEditWorkoutModal}
        onFormChange={(field, value) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: { ...prev.form, [field]: value },
          }))
        }
        onExerciseNameChange={(idx, value) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises: prev.form.exercises.map((ex, exIdx) =>
                exIdx === idx ? { ...ex, exercise_name: value } : ex
              ),
            },
          }))
        }
        onSetFieldChange={(exIdx, setIdx, field, value) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises: prev.form.exercises.map((ex, idx) => {
                if (idx !== exIdx) return ex;
                const sets = ex.sets.map((set, sIdx) =>
                  sIdx === setIdx ? { ...set, [field]: value } : set
                );
                return { ...ex, sets };
              }),
            },
          }))
        }
        onAddExercise={() =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises: [
                ...prev.form.exercises,
                { exercise_name: "", sets: [{ weight: "", reps: "" }] },
              ],
            },
          }))
        }
        onRemoveExercise={(idx) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises:
                prev.form.exercises.filter((_, exIdx) => exIdx !== idx) ||
                prev.form.exercises,
            },
          }))
        }
        onAddSet={(exIdx) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises: prev.form.exercises.map((ex, idx) =>
                idx === exIdx
                  ? { ...ex, sets: [...ex.sets, { weight: "", reps: "" }] }
                  : ex
              ),
            },
          }))
        }
        onRemoveSet={(exIdx, setIdx) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises: prev.form.exercises.map((ex, idx) => {
                if (idx !== exIdx) return ex;
                const nextSets = ex.sets.filter((_, sIdx) => sIdx !== setIdx);
                return { ...ex, sets: nextSets.length ? nextSets : ex.sets };
              }),
            },
          }))
        }
        onSubmit={handleUpdateWorkout}
        title="Edit Workout"
        submitLabel="Update Workout"
      />

      <CreateDietModal
        open={showCreateDiet}
        form={dietForm}
        creating={creatingDiet}
        onClose={closeCreateDiet}
        onFormChange={handleDietFormChange}
        onMealChange={(idx, field, value) =>
          handleMealFieldChange(idx, field, value, setDietForm)
        }
        onAddMeal={() => addMeal(setDietForm)}
        onRemoveMeal={(idx) => removeMeal(idx, setDietForm)}
        onSubmit={handleCreateDiet}
      />

      <CreateDietModal
        open={dietEditModal.open}
        form={dietEditModal.form}
        creating={dietEditModal.submitting}
        onClose={closeEditDietModal}
        onFormChange={(field, value) =>
          setDietEditModal((prev) => ({
            ...prev,
            form: { ...prev.form, [field]: value },
          }))
        }
        onMealChange={(idx, field, value) =>
          setDietEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              meals: prev.form.meals.map((meal, mealIdx) =>
                mealIdx === idx ? { ...meal, [field]: value } : meal
              ),
            },
          }))
        }
        onAddMeal={() =>
          setDietEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              meals: [
                ...prev.form.meals,
                { mealName: "", quantity: "", timing: "", notes: "" },
              ],
            },
          }))
        }
        onRemoveMeal={(idx) =>
          setDietEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              meals:
                prev.form.meals.filter((_, mealIdx) => mealIdx !== idx) ||
                prev.form.meals,
            },
          }))
        }
        onSubmit={handleUpdateDiet}
        title="Edit Diet Schedule"
        submitLabel="Update Diet"
      />

      <AssignWorkoutModal
        modal={assignWorkoutModal}
        assigningClientId={assigningWorkoutClientId}
        onClose={closeAssignWorkoutModal}
        onSelectDay={handleAssignSelection}
        onAssign={handleAssignClientToWorkout}
      />

      <AssignDietModal
        modal={assignDietModal}
        assigningClientId={assigningDietClientId}
        onClose={closeAssignDietModal}
        onAssign={handleAssignDietToClient}
      />

      <div className="fixed right-6 bottom-6 flex flex-col gap-3 z-50">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            id={toast.id}
            type={toast.type}
            message={toast.message}
            onClose={() =>
              setToasts((prev) => prev.filter((t) => t.id !== toast.id))
            }
          />
        ))}
      </div>
    </div>
  );
}

function useMemoizedHeading(pathname) {
  return React.useMemo(() => {
    if (pathname.startsWith("/trainer/clients/add")) return "Add Client";
    if (pathname.startsWith("/trainer/clients")) return "All Clients";
    if (pathname.startsWith("/trainer/create-workout")) return "Create Workout";
    if (pathname.startsWith("/trainer/create-diet")) return "Create Diet";
    if (pathname.startsWith("/trainer/workouts")) return "All Workouts";
    if (pathname.startsWith("/trainer/templates")) return "All Diets";
    return "";
  }, [pathname]);
}

function useToastSetter(setter) {
  return useCallback(
    (type, message) =>
      setter((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          type,
          message,
        },
      ]),
    [setter]
  );
}

function buildWorkoutPayload(form) {
  return {
    name: form.name,
    notes: form.notes,
    exercises: form.exercises.map((ex) => ({
      exercise_name: ex.exercise_name,
      planned_sets: ex.sets.length,
      planned_weights: ex.sets.map((set) =>
        set.weight ? Number(set.weight) : 0
      ),
      planned_reps: ex.sets.map((set) => (set.reps ? Number(set.reps) : 0)),
    })),
  };
}

function convertWorkoutToForm(workout) {
  if (!workout) return initialWorkoutForm;
  return {
    name: workout.name || "",
    notes: workout.notes || "",
    exercises: workout.exercises?.length
      ? workout.exercises.map((ex) => {
          const maxPairs = Math.max(
            ex.planned_sets ?? 0,
            ex.planned_weights?.length || 0,
            ex.planned_reps?.length || 0
          );
          const sets =
            maxPairs > 0
              ? Array.from({ length: maxPairs }, (_, idx) => ({
                  weight: ex.planned_weights?.[idx] ?? "",
                  reps: ex.planned_reps?.[idx] ?? "",
                }))
              : [{ weight: "", reps: "" }];
          return {
            exercise_name: ex.exercise_name || "",
            sets,
          };
        })
      : initialWorkoutForm.exercises,
  };
}

function buildDietPayload(form) {
  return {
    name: form.name,
    goal: form.goal,
    items: form.meals.map((meal) => ({
      mealName: meal.mealName,
      quantity: meal.quantity,
      timing: meal.timing,
      notes: meal.notes,
    })),
  };
}

function convertDietToForm(diet) {
  if (!diet) return initialDietForm;
  const meals = (diet.items || []).map((item) => ({
    mealName: item.mealName || item.meal_name || "",
    quantity: item.quantity || "",
    timing: item.timing || "",
    notes: item.notes || "",
  }));
  return {
    name: diet.name || "",
    goal: diet.goal || "",
    meals: meals.length ? meals : initialDietForm.meals,
  };
}
