import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface User {
  id: string;
  name: string;
}

interface Keyword {
  id: string;
  name: string;
}

enum AlertType {
  PRICE = 'PRICE',
  VOLUME = 'VOLUME',
  TREND = 'TREND',
  NEWS = 'NEWS'
}

interface AlertFormData {
  id: string;
  type: AlertType;
  condition: string;
  threshold?: number;
  isActive: boolean;
  lastTriggered?: string;
  userId: string;
  keywordId: string;
}

interface AlertFormProps {
  initialData?: Partial<AlertFormData>;
  users: User[];
  keywords: Keyword[];
  onSubmit: (data: AlertFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const AlertForm: React.FC<AlertFormProps> = ({
  initialData,
  users,
  keywords,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<AlertFormData>({
    defaultValues: {
      id: initialData?.id || '',
      type: initialData?.type || AlertType.PRICE,
      condition: initialData?.condition || '',
      threshold: initialData?.threshold || undefined,
      isActive: initialData?.isActive ?? true,
      lastTriggered: initialData?.lastTriggered || '',
      userId: initialData?.userId || '',
      keywordId: initialData?.keywordId || ''
    }
  });

  const handleFormSubmit = async (data: AlertFormData) => {
    try {
      await onSubmit(data);
      reset();
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="alert-form">
      <div className="form-group">
        <label htmlFor="id">ID *</label>
        <input
          id="id"
          type="text"
          {...register('id', {
            required: 'ID is required',
            minLength: {
              value: 1,
              message: 'ID must not be empty'
            }
          })}
          disabled={isLoading}
        />
        {errors.id && <span className="error">{errors.id.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="type">Type *</label>
        <Controller
          name="type"
          control={control}
          rules={{ required: 'Type is required' }}
          render={({ field }) => (
            <select {...field} id="type" disabled={isLoading}>
              {Object.values(AlertType).map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          )}
        />
        {errors.type && <span className="error">{errors.type.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="condition">Condition *</label>
        <input
          id="condition"
          type="text"
          {...register('condition', {
            required: 'Condition is required',
            minLength: {
              value: 1,
              message: 'Condition must not be empty'
            }
          })}
          disabled={isLoading}
        />
        {errors.condition && <span className="error">{errors.condition.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="threshold">Threshold</label>
        <input
          id="threshold"
          type="number"
          step="any"
          {...register('threshold', {
            valueAsNumber: true,
            validate: (value) => {
              if (value !== undefined && value !== null && isNaN(value)) {
                return 'Threshold must be a valid number';
              }
              return true;
            }
          })}
          disabled={isLoading}
        />
        {errors.threshold && <span className="error">{errors.threshold.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="isActive">
          <input
            id="isActive"
            type="checkbox"
            {...register('isActive')}
            disabled={isLoading}
          />
          Active *
        </label>
      </div>

      <div className="form-group">
        <label htmlFor="lastTriggered">Last Triggered</label>
        <input
          id="lastTriggered"
          type="datetime-local"
          {...register('lastTriggered')}
          disabled={isLoading}
        />
        {errors.lastTriggered && <span className="error">{errors.lastTriggered.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="userId">User *</label>
        <Controller
          name="userId"
          control={control}
          rules={{ required: 'User is required' }}
          render={({ field }) => (
            <select {...field} id="userId" disabled={isLoading}>
              <option value="">Select a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.userId && <span className="error">{errors.userId.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="keywordId">Keyword *</label>
        <Controller
          name="keywordId"
          control={control}
          rules={{ required: 'Keyword is required' }}
          render={({ field }) => (
            <select {...field} id="keywordId" disabled={isLoading}>
              <option value="">Select a keyword</option>
              {keywords.map((keyword) => (
                <option key={keyword.id} value={keyword.id}>
                  {keyword.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.keywordId && <span className="error">{errors.keywordId.message}</span>}
      </div>

      <div className="form-actions">
        <button
          type="submit"
          disabled={isLoading}
          className="submit-button"
        >
          {isLoading ? 'Submitting...' : 'Submit'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="cancel-button"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default AlertForm;