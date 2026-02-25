import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Project {
  id: string;
  name: string;
}

interface CompetitorFormData {
  id: string;
  domain: string;
  name: string;
  isActive: boolean;
  addedAt: string;
  projectId?: string;
}

interface CompetitorFormProps {
  initialData?: Partial<CompetitorFormData>;
  projects?: Project[];
  onSubmit: (data: CompetitorFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const CompetitorForm: React.FC<CompetitorFormProps> = ({
  initialData,
  projects = [],
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm<CompetitorFormData>({
    defaultValues: {
      id: initialData?.id || '',
      domain: initialData?.domain || '',
      name: initialData?.name || '',
      isActive: initialData?.isActive || true,
      addedAt: initialData?.addedAt || new Date().toISOString().split('T')[0],
      projectId: initialData?.projectId || ''
    }
  });

  const onFormSubmit = async (data: CompetitorFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isFormLoading = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 max-w-md mx-auto p-6 bg-white shadow-md rounded-lg">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-1">
          ID *
        </label>
        <input
          {...register('id', {
            required: 'ID is required',
            minLength: { value: 1, message: 'ID cannot be empty' }
          })}
          type="text"
          id="id"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="domain" className="block text-sm font-medium text-gray-700 mb-1">
          Domain *
        </label>
        <input
          {...register('domain', {
            required: 'Domain is required',
            pattern: {
              value: /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9](?:\.[a-zA-Z]{2,})+$/,
              message: 'Please enter a valid domain'
            }
          })}
          type="text"
          id="domain"
          placeholder="example.com"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
        />
        {errors.domain && (
          <p className="mt-1 text-sm text-red-600">{errors.domain.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Name *
        </label>
        <input
          {...register('name', {
            required: 'Name is required',
            minLength: { value: 2, message: 'Name must be at least 2 characters' },
            maxLength: { value: 100, message: 'Name must not exceed 100 characters' }
          })}
          type="text"
          id="name"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-center">
          <Controller
            name="isActive"
            control={control}
            rules={{ required: 'Active status is required' }}
            render={({ field }) => (
              <input
                type="checkbox"
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                disabled={isFormLoading}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded disabled:opacity-50"
              />
            )}
          />
          <span className="text-sm font-medium text-gray-700">Is Active *</span>
        </label>
        {errors.isActive && (
          <p className="mt-1 text-sm text-red-600">{errors.isActive.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="addedAt" className="block text-sm font-medium text-gray-700 mb-1">
          Added At *
        </label>
        <input
          {...register('addedAt', {
            required: 'Added date is required'
          })}
          type="date"
          id="addedAt"
          disabled={isFormLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
        />
        {errors.addedAt && (
          <p className="mt-1 text-sm text-red-600">{errors.addedAt.message}</p>
        )}
      </div>

      {projects.length > 0 && (
        <div>
          <label htmlFor="projectId" className="block text-sm font-medium text-gray-700 mb-1">
            Project
          </label>
          <select
            {...register('projectId')}
            id="projectId"
            disabled={isFormLoading}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
          >
            <option value="">Select a project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex space-x-4 pt-4">
        <button
          type="submit"
          disabled={isFormLoading}
          className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isFormLoading ? 'Submitting...' : 'Submit'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isFormLoading}
          className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default CompetitorForm;