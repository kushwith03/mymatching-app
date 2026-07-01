import ActivityCoreDetailsSection from "./ActivityCoreDetailsSection";
import ActivityTimingSection from "./ActivityTimingSection";
import ActivityLocationSection from "./ActivityLocationSection";
import ActivityRequirementsSection from "./ActivityRequirementsSection";

interface ActivityFormSectionsProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFormData: (data: any) => void;
  formErrors?: { [key: string]: string };
}

export default function ActivityFormSections({
  formData,
  setFormData,
  formErrors = {},
}: ActivityFormSectionsProps) {
  return (
    <div className="space-y-8 lg:space-y-10">
      <ActivityCoreDetailsSection
        formData={formData}
        setFormData={setFormData}
        formErrors={formErrors}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
        <ActivityTimingSection
          formData={formData}
          setFormData={setFormData}
          formErrors={formErrors}
        />
        <ActivityLocationSection
          formData={formData}
          setFormData={setFormData}
          formErrors={formErrors}
        />
      </div>

      <ActivityRequirementsSection
        formData={formData}
        setFormData={setFormData}
        formErrors={formErrors}
      />
    </div>
  );
}
