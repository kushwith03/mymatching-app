import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { validateActivityTimes } from "@/lib/validation";

export function useCreateActivity() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    sub_category: "",
    venue_name: "",
    venue_locality: "",
    latitude: null as number | null,
    longitude: null as number | null,
    start_time: "",
    end_time: "",
    max_participants: "" as number | "",
    min_reliability_score: 0,
    require_identity_tier: 0,
  });

  useEffect(() => {
    if (Object.keys(formErrors).length === 0) return;

    setFormErrors((prev) => {
      const next = { ...prev };
      if (formData.title?.trim() && next.title) delete next.title;
      if (formData.category && next.category) delete next.category;
      if (formData.sub_category && next.sub_category) delete next.sub_category;
      if (formData.description?.trim() && next.description)
        delete next.description;
      if (formData.start_time && next.start_time) delete next.start_time;
      if (formData.end_time && next.end_time) delete next.end_time;
      if (formData.venue_name?.trim() && next.venue_name)
        delete next.venue_name;
      if (formData.latitude && next.location) delete next.location;
      if (
        formData.max_participants &&
        formData.max_participants > 0 &&
        next.max_participants
      )
        delete next.max_participants;

      // If time errors were resolved
      if (
        formData.start_time &&
        formData.end_time &&
        (next.start_time || next.end_time)
      ) {
        const timeError = validateActivityTimes(
          new Date(formData.start_time),
          new Date(formData.end_time),
        );
        if (!timeError) {
          delete next.start_time;
          delete next.end_time;
        }
      }

      // Remove main error if all field errors are resolved
      if (Object.keys(next).length === 0 && error) {
        setError("");
      }

      return Object.keys(next).length === Object.keys(prev).length
        ? prev
        : next;
    });
  }, [formData, error]);

  const createMutation = useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: async (payload: any) => {
      const { data } = await api.post("/activities", payload);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      navigate(`/activities/${data.activity.id}`);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      let errorMessage =
        err.response?.data?.error || "Failed to launch activity";
      try {
        const parsedError = JSON.parse(errorMessage);
        if (Array.isArray(parsedError)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          errorMessage = parsedError.map((e: any) => e.message).join(" • ");
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) {
        // Not a JSON string
      }
      setError(errorMessage);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFormErrors({});

    // Front-end validation
    const errors: { [key: string]: string } = {};
    if (!formData.title?.trim())
      errors.title = "Give your activity a catchy title.";
    if (!formData.category) errors.category = "Please choose a category.";
    if (!formData.sub_category)
      errors.sub_category = "Which specific activity are you planning?";
    if (!formData.description?.trim())
      errors.description =
        "Add a quick description so people know what to expect.";
    if (!formData.start_time) errors.start_time = "When should people arrive?";
    if (!formData.end_time) errors.end_time = "When will you wrap up?";
    if (!formData.latitude || !formData.longitude)
      errors.location = "Please pin the exact location on the map.";
    if (!formData.venue_name?.trim())
      errors.venue_name = "Where are you all meeting?";
    if (!formData.max_participants || formData.max_participants < 1)
      errors.max_participants = "How many people can join?";

    if (formData.start_time && formData.end_time) {
      const timeError = validateActivityTimes(
        new Date(formData.start_time),
        new Date(formData.end_time),
      );
      if (timeError) {
        errors.start_time = timeError;
        errors.end_time = timeError;
      }
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setError("Almost there! We just need a few more details.");

      // Auto scroll to first error
      const firstErrorField = Object.keys(errors)[0];
      const element = document.getElementById(`field-${firstErrorField}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const payload: any = { ...formData };

      // Sanitize fields to prevent Zod validation errors
      if (payload.venue_name) {
        payload.venue_name = payload.venue_name.slice(0, 100);
      }
      if (!payload.venue_locality) {
        delete payload.venue_locality;
      }

      const startDate = new Date(formData.start_time);
      const endDate = new Date(formData.end_time);

      const timeError = validateActivityTimes(startDate, endDate);
      if (timeError) {
        setError(timeError);
        return;
      }

      createMutation.mutate({
        ...payload,
        start_time: startDate,
        end_time: endDate,
      });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err: any) {
      // Catch any unexpected sync errors
      setError("An unexpected error occurred.");
    }
  };

  return {
    formData,
    setFormData,
    error,
    formErrors,
    createMutation,
    handleSubmit,
  };
}
