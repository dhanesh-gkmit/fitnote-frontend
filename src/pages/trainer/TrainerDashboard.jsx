import React from 'react'
import { useAuth } from '../../context/AuthContext'
const TrainerDashboard = () => {
  
  const {logout}=useAuth()
  return (
    <div className="min-h-screen flex bg-transparent">
      <Sidebar open={isMobileSidebarOpen} onClose={() => setIsMobileSidebarOpen(false)} />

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
           <main className="p-6 md:p-8 pt-20 relative z-10">
             <div className="max-w-6xl mx-auto">{mainSection}</div>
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
        onExerciseNameChange={(idx, value) => handleExerciseNameChange(idx, value, setWorkoutForm)}
        onSetFieldChange={(exIdx, setIdx, field, value) => handleSetFieldChange(exIdx, setIdx, field, value, setWorkoutForm)}
        onAddExercise={() => addExercise(setWorkoutForm)}
        onRemoveExercise={(idx) => removeExercise(idx, setWorkoutForm)}
        onAddSet={(idx) => addSet(idx, setWorkoutForm)}
        onRemoveSet={(exIdx, setIdx) => removeSet(exIdx, setIdx, setWorkoutForm)}
        onSubmit={handleCreateWorkout}
      />

      <CreateWorkoutModal
        open={workoutEditModal.open}
        form={workoutEditModal.form}
        creating={workoutEditModal.submitting}
        onClose={closeEditWorkoutModal}
        onFormChange={(field, value) =>
          setWorkoutEditModal((prev) => ({ ...prev, form: { ...prev.form, [field]: value } }))
        }
        onExerciseNameChange={(idx, value) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises: prev.form.exercises.map((ex, exIdx) => (exIdx === idx ? { ...ex, exercise_name: value } : ex)),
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
                const sets = ex.sets.map((set, sIdx) => (sIdx === setIdx ? { ...set, [field]: value } : set));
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
              exercises: [...prev.form.exercises, { exercise_name: "", sets: [{ weight: "", reps: "" }] }],
            },
          }))
        }
        onRemoveExercise={(idx) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises: prev.form.exercises.filter((_, exIdx) => exIdx !== idx) || prev.form.exercises,
            },
          }))
        }
        onAddSet={(exIdx) =>
          setWorkoutEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              exercises: prev.form.exercises.map((ex, idx) =>
                idx === exIdx ? { ...ex, sets: [...ex.sets, { weight: "", reps: "" }] } : ex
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
        onMealChange={(idx, field, value) => handleMealFieldChange(idx, field, value, setDietForm)}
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
          setDietEditModal((prev) => ({ ...prev, form: { ...prev.form, [field]: value } }))
        }
        onMealChange={(idx, field, value) =>
          setDietEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              meals: prev.form.meals.map((meal, mealIdx) => (mealIdx === idx ? { ...meal, [field]: value } : meal)),
            },
          }))
        }
        onAddMeal={() =>
          setDietEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              meals: [...prev.form.meals, { mealName: "", quantity: "", timing: "", notes: "" }],
            },
          }))
        }
        onRemoveMeal={(idx) =>
          setDietEditModal((prev) => ({
            ...prev,
            form: {
              ...prev.form,
              meals: prev.form.meals.filter((_, mealIdx) => mealIdx !== idx) || prev.form.meals,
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
            onClose={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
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
      planned_weights: ex.sets.map((set) => (set.weight ? Number(set.weight) : 0)),
      planned_reps: ex.sets.map((set) => (set.reps ? Number(set.reps) : 0)),
    })),
  };
}

function convertWorkoutToForm(workout) {
  if (!workout) return initialWorkoutForm;
  return {
    name: workout.name || "",
    notes: workout.notes || "",
    exercises:
      workout.exercises?.length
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
