import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

interface User {
  id: string;
  name: string;
}

interface ProjectFormData {
  id: string;
  name: string;
  domain: string;
  searchEngine: SearchEngine;
  location?: string;
  language: string;
  createdAt: Date;
  userId: string;
}

enum SearchEngine {
  GOOGLE = 'google',
  BING = 'bing',
  YAHOO = 'yahoo',
  DUCKDUCKGO = 'duckduckgo'
}

interface ProjectFormProps {
  initialData?: Partial<ProjectFormData>;
  users: User[];
  onSubmit: (data: ProjectFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const schema = yup.object({
  id: yup.string().required('ID is required'),
  name: yup.string().required('Name is required').min(1, 'Name cannot be empty'),
  domain: yup.string().required('Domain is required').url('Must be a valid URL'),
  searchEngine: yup.mixed<SearchEngine>().oneOf(Object.values(SearchEngine)).required('Search engine is required'),
  location: yup.string().optional(),
  language: yup.string().required('Language is required'),
  createdAt: yup.date().required('Created date is required'),
  userId: yup.string().required('User is required')
});

export const ProjectForm: React.FC<ProjectFormProps> = ({
  initialData,
  users,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    register
  } = useForm<ProjectFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      id: initialData?.id || '',
      name: initialData?.name || '',
      domain: initialData?.domain || '',
      searchEngine: initialData?.searchEngine || SearchEngine.GOOGLE,
      location: initialData?.location || '',
      language: initialData?.language || '',
      createdAt: initialData?.createdAt || new Date(),
      userId: initialData?.userId || ''
    }
  });

  const handleFormSubmit = async (data: ProjectFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const formatDateForInput = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="project-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id')}
          className={errors.id ? 'error' : ''}
          disabled={isLoading || isSubmitting}
        />
        {errors.id && <span className="error-message">{errors.id.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="name">Name *</label>
        <input
          id="name"
          type="text"
          {...register('name')}
          className={errors.name ? 'error' : ''}
          disabled={isLoading || isSubmitting}
        />
        {errors.name && <span className="error-message">{errors.name.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="domain">Domain *</label>
        <input
          id="domain"
          type="url"
          placeholder="https://example.com"
          {...register('domain')}
          className={errors.domain ? 'error' : ''}
          disabled={isLoading || isSubmitting}
        />
        {errors.domain && <span className="error-message">{errors.domain.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="searchEngine">Search Engine *</label>
        <Controller
          name="searchEngine"
          control={control}
          render={({ field }) => (
            <select
              id="searchEngine"
              {...field}
              className={errors.searchEngine ? 'error' : ''}
              disabled={isLoading || isSubmitting}
            >
              <option value="">Select search engine</option>
              {Object.values(SearchEngine).map((engine) => (
                <option key={engine} value={engine}>
                  {engine.charAt(0).toUpperCase() + engine.slice(1)}
                </option>
              ))}
            </select>
          )}
        />
        {errors.searchEngine && <span className="error-message">{errors.searchEngine.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="location">Location</label>
        <input
          id="location"
          type="text"
          {...register('location')}
          className={errors.location ? 'error' : ''}
          disabled={isLoading || isSubmitting}
        />
        {errors.location && <span className="error-message">{errors.location.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="language">Language *</label>
        <input
          id="language"
          type="text"
          placeholder="e.g., en, es, fr"
          {...register('language')}
          className={errors.language ? 'error' : ''}
          disabled={isLoading || isSubmitting}
        />
        {errors.language && <span className="error-message">{errors.language.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="createdAt">Created Date *</label>
        <Controller
          name="createdAt"
          control={control}
          render={({ field: { onChange, value, ...field } }) => (
            <input
              id="createdAt"
              type="date"
              {...field}
              value={value instanceof Date ? formatDateForInput(value) : value}
              onChange={(e) => onChange(new Date(e.target.value))}
              className={errors.createdAt ? 'error' : ''}
              disabled={isLoading || isSubmitting}
            />
          )}
        />
        {errors.createdAt && <span className="error-message">{errors.createdAt.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="userId">User *</label>
        <Controller
          name="userId"
          control={control}
          render={({ field }) => (
            <select
              id="userId"
              {...field}
              className={errors.userId ? 'error' : ''}
              disabled={isLoading || isSubmitting}
            >
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.userId && <span className="error-message">{errors.userId.message}</span>}
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={isLoading || isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isLoading || isSubmitting}
        >
          {isLoading || isSubmitting ? 'Saving...' : 'Save Project'}
        </button>
      </div>
    </form>
  );
};