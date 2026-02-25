import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Project {
  id: string;
  name: string;
}

interface ReportFormData {
  id: string;
  name: string;
  type: ReportType;
  schedule?: ReportSchedule;
  recipients?: string;
  config: string;
  createdAt: string;
  projectId: string;
}

enum ReportType {
  SUMMARY = 'summary',
  DETAILED = 'detailed',
  ANALYTICS = 'analytics',
  CUSTOM = 'custom'
}

enum ReportSchedule {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly'
}

interface ReportFormProps {
  initialData?: Partial<ReportFormData>;
  projects: Project[];
  onSubmit: (data: ReportFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const ReportForm: React.FC<ReportFormProps> = ({
  initialData,
  projects,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm<ReportFormData>({
    defaultValues: {
      id: initialData?.id || '',
      name: initialData?.name || '',
      type: initialData?.type || ReportType.SUMMARY,
      schedule: initialData?.schedule,
      recipients: initialData?.recipients || '',
      config: initialData?.config || '',
      createdAt: initialData?.createdAt || new Date().toISOString().split('T')[0],
      projectId: initialData?.projectId || ''
    }
  });

  const handleFormSubmit = async (data: ReportFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="report-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required'
          })}
          disabled={isFormLoading}
        />
        {errors.id && <span className="error">{errors.id.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="name">Name *</label>
        <input
          id="name"
          type="text"
          {...register('name', {
            required: 'Name is required',
            minLength: {
              value: 1,
              message: 'Name must not be empty'
            }
          })}
          disabled={isFormLoading}
        />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="type">Type *</label>
        <Controller
          name="type"
          control={control}
          rules={{ required: 'Type is required' }}
          render={({ field }) => (
            <select
              id="type"
              {...field}
              disabled={isFormLoading}
            >
              <option value="">Select type</option>
              {Object.values(ReportType).map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          )}
        />
        {errors.type && <span className="error">{errors.type.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="schedule">Schedule</label>
        <Controller
          name="schedule"
          control={control}
          render={({ field }) => (
            <select
              id="schedule"
              {...field}
              disabled={isFormLoading}
            >
              <option value="">Select schedule (optional)</option>
              {Object.values(ReportSchedule).map((schedule) => (
                <option key={schedule} value={schedule}>
                  {schedule.charAt(0).toUpperCase() + schedule.slice(1)}
                </option>
              ))}
            </select>
          )}
        />
        {errors.schedule && <span className="error">{errors.schedule.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="recipients">Recipients</label>
        <textarea
          id="recipients"
          rows={3}
          {...register('recipients')}
          disabled={isFormLoading}
          placeholder="Enter email addresses separated by commas"
        />
        {errors.recipients && <span className="error">{errors.recipients.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="config">Configuration *</label>
        <textarea
          id="config"
          rows={5}
          {...register('config', {
            required: 'Configuration is required'
          })}
          disabled={isFormLoading}
          placeholder="Enter JSON configuration"
        />
        {errors.config && <span className="error">{errors.config.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="createdAt">Created At *</label>
        <input
          id="createdAt"
          type="date"
          {...register('createdAt', {
            required: 'Created date is required'
          })}
          disabled={isFormLoading}
        />
        {errors.createdAt && <span className="error">{errors.createdAt.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="projectId">Project *</label>
        <Controller
          name="projectId"
          control={control}
          rules={{ required: 'Project is required' }}
          render={({ field }) => (
            <select
              id="projectId"
              {...field}
              disabled={isFormLoading}
            >
              <option value="">Select project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.projectId && <span className="error">{errors.projectId.message}</span>}
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={isFormLoading}
          className="btn btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isFormLoading}
          className="btn btn-primary"
        >
          {isFormLoading ? 'Saving...' : 'Save Report'}
        </button>
      </div>
    </form>
  );
};

export default ReportForm;