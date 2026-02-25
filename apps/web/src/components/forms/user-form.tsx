import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  lastLoginAt?: Date;
}

enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator'
}

interface UserFormData {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
  lastLoginAt?: string;
}

interface UserFormProps {
  user?: User;
  onSubmit: (data: UserFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const UserForm: React.FC<UserFormProps> = ({ 
  user, 
  onSubmit, 
  onCancel, 
  isLoading = false 
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm<UserFormData>({
    defaultValues: {
      id: user?.id || '',
      email: user?.email || '',
      name: user?.name || '',
      role: user?.role || UserRole.USER,
      createdAt: user?.createdAt ? new Date(user.createdAt).toISOString().split('T')[0] : '',
      lastLoginAt: user?.lastLoginAt ? new Date(user.lastLoginAt).toISOString().split('T')[0] : ''
    }
  });

  const handleFormSubmit = async (data: UserFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="user-form">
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
        <label htmlFor="email">Email *</label>
        <input
          id="email"
          type="email"
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address'
            }
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.email && <span className="error">{errors.email.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="name">Name *</label>
        <input
          id="name"
          type="text"
          {...register('name', {
            required: 'Name is required',
            minLength: {
              value: 2,
              message: 'Name must be at least 2 characters'
            }
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="role">Role *</label>
        <Controller
          name="role"
          control={control}
          rules={{ required: 'Role is required' }}
          render={({ field }) => (
            <select
              id="role"
              {...field}
              disabled={isLoading || isSubmitting}
            >
              <option value="">Select a role</option>
              {Object.values(UserRole).map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          )}
        />
        {errors.role && <span className="error">{errors.role.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="createdAt">Created At *</label>
        <input
          id="createdAt"
          type="date"
          {...register('createdAt', {
            required: 'Created date is required'
          })}
          disabled={isLoading || isSubmitting}
        />
        {errors.createdAt && <span className="error">{errors.createdAt.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="lastLoginAt">Last Login At</label>
        <input
          id="lastLoginAt"
          type="date"
          {...register('lastLoginAt')}
          disabled={isLoading || isSubmitting}
        />
        {errors.lastLoginAt && <span className="error">{errors.lastLoginAt.message}</span>}
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading || isSubmitting}
          className="btn btn-cancel"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading || isSubmitting}
          className="btn btn-submit"
        >
          {isLoading || isSubmitting ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default UserForm;