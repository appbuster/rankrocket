import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Keyword {
  id: string;
  term: string;
  searchVolume?: number;
  difficulty?: number;
  currentRank?: number;
  previousRank?: number;
  bestRank?: number;
  addedAt: Date;
  projectId?: string;
}

interface KeywordFormData {
  id: string;
  term: string;
  searchVolume?: number;
  difficulty?: number;
  currentRank?: number;
  previousRank?: number;
  bestRank?: number;
  addedAt: string;
  projectId?: string;
}

interface KeywordFormProps {
  initialData?: Keyword;
  projects?: { id: string; name: string; }[];
  onSubmit: (data: KeywordFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const KeywordForm: React.FC<KeywordFormProps> = ({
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
  } = useForm<KeywordFormData>({
    defaultValues: {
      id: initialData?.id || '',
      term: initialData?.term || '',
      searchVolume: initialData?.searchVolume || undefined,
      difficulty: initialData?.difficulty || undefined,
      currentRank: initialData?.currentRank || undefined,
      previousRank: initialData?.previousRank || undefined,
      bestRank: initialData?.bestRank || undefined,
      addedAt: initialData?.addedAt 
        ? new Date(initialData.addedAt).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      projectId: initialData?.projectId || ''
    }
  });

  const handleFormSubmit = async (data: KeywordFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="keyword-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required'
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.id && <span className="error">{errors.id.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="term">Term *</label>
        <input
          id="term"
          type="text"
          {...register('term', {
            required: 'Term is required',
            minLength: {
              value: 1,
              message: 'Term must be at least 1 character long'
            }
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.term && <span className="error">{errors.term.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="searchVolume">Search Volume</label>
        <input
          id="searchVolume"
          type="number"
          min="0"
          {...register('searchVolume', {
            valueAsNumber: true,
            min: {
              value: 0,
              message: 'Search volume must be 0 or greater'
            }
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.searchVolume && <span className="error">{errors.searchVolume.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="difficulty">Difficulty</label>
        <input
          id="difficulty"
          type="number"
          min="0"
          max="100"
          {...register('difficulty', {
            valueAsNumber: true,
            min: {
              value: 0,
              message: 'Difficulty must be 0 or greater'
            },
            max: {
              value: 100,
              message: 'Difficulty must be 100 or less'
            }
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.difficulty && <span className="error">{errors.difficulty.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="currentRank">Current Rank</label>
        <input
          id="currentRank"
          type="number"
          min="1"
          {...register('currentRank', {
            valueAsNumber: true,
            min: {
              value: 1,
              message: 'Current rank must be 1 or greater'
            }
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.currentRank && <span className="error">{errors.currentRank.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="previousRank">Previous Rank</label>
        <input
          id="previousRank"
          type="number"
          min="1"
          {...register('previousRank', {
            valueAsNumber: true,
            min: {
              value: 1,
              message: 'Previous rank must be 1 or greater'
            }
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.previousRank && <span className="error">{errors.previousRank.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="bestRank">Best Rank</label>
        <input
          id="bestRank"
          type="number"
          min="1"
          {...register('bestRank', {
            valueAsNumber: true,
            min: {
              value: 1,
              message: 'Best rank must be 1 or greater'
            }
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.bestRank && <span className="error">{errors.bestRank.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="addedAt">Added At *</label>
        <input
          id="addedAt"
          type="date"
          {...register('addedAt', {
            required: 'Added at date is required'
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.addedAt && <span className="error">{errors.addedAt.message}</span>}
      </div>

      {projects.length > 0 && (
        <div className="form-group">
          <label htmlFor="projectId">Project</label>
          <Controller
            name="projectId"
            control={control}
            render={({ field }) => (
              <select
                id="projectId"
                {...field}
                disabled={isLoading || isSubmitting}
              >
                <option value="">Select a project</option>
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
      )}

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading || isSubmitting}
          className="cancel-button"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading || isSubmitting}
          className="submit-button"
        >
          {isLoading || isSubmitting ? 'Saving...' : 'Save Keyword'}
        </button>
      </div>
    </form>
  );
};

export default KeywordForm;