import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Keyword {
  id: string;
  name: string;
}

interface RankHistoryFormData {
  id: string;
  rank?: number;
  url?: string;
  serpFeatures?: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  checkedAt: string;
  keywordId: string;
}

interface RankHistoryFormProps {
  initialData?: Partial<RankHistoryFormData>;
  keywords: Keyword[];
  onSubmit: (data: RankHistoryFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const RankHistoryForm: React.FC<RankHistoryFormProps> = ({
  initialData,
  keywords,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm<RankHistoryFormData>({
    defaultValues: {
      id: initialData?.id || '',
      rank: initialData?.rank || undefined,
      url: initialData?.url || '',
      serpFeatures: initialData?.serpFeatures || '',
      deviceType: initialData?.deviceType || 'desktop',
      checkedAt: initialData?.checkedAt || new Date().toISOString().split('T')[0],
      keywordId: initialData?.keywordId || ''
    }
  });

  const handleFormSubmit = async (data: RankHistoryFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const deviceTypeOptions = [
    { value: 'desktop', label: 'Desktop' },
    { value: 'mobile', label: 'Mobile' },
    { value: 'tablet', label: 'Tablet' }
  ];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700">
          ID *
        </label>
        <input
          {...register('id', { 
            required: 'ID is required',
            minLength: { value: 1, message: 'ID cannot be empty' }
          })}
          type="text"
          id="id"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          disabled={isLoading || isSubmitting}
        />
        {errors.id && (
          <p className="mt-1 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="rank" className="block text-sm font-medium text-gray-700">
          Rank
        </label>
        <input
          {...register('rank', { 
            valueAsNumber: true,
            min: { value: 1, message: 'Rank must be greater than 0' },
            validate: (value) => {
              if (value !== undefined && (!Number.isInteger(value) || value < 1)) {
                return 'Rank must be a positive integer';
              }
              return true;
            }
          })}
          type="number"
          id="rank"
          min="1"
          step="1"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          disabled={isLoading || isSubmitting}
        />
        {errors.rank && (
          <p className="mt-1 text-sm text-red-600">{errors.rank.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="url" className="block text-sm font-medium text-gray-700">
          URL
        </label>
        <input
          {...register('url', {
            pattern: {
              value: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
              message: 'Please enter a valid URL'
            }
          })}
          type="url"
          id="url"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          disabled={isLoading || isSubmitting}
        />
        {errors.url && (
          <p className="mt-1 text-sm text-red-600">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="serpFeatures" className="block text-sm font-medium text-gray-700">
          SERP Features
        </label>
        <textarea
          {...register('serpFeatures')}
          id="serpFeatures"
          rows={4}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          disabled={isLoading || isSubmitting}
        />
        {errors.serpFeatures && (
          <p className="mt-1 text-sm text-red-600">{errors.serpFeatures.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="deviceType" className="block text-sm font-medium text-gray-700">
          Device Type *
        </label>
        <Controller
          name="deviceType"
          control={control}
          rules={{ required: 'Device type is required' }}
          render={({ field }) => (
            <select
              {...field}
              id="deviceType"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              disabled={isLoading || isSubmitting}
            >
              {deviceTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        />
        {errors.deviceType && (
          <p className="mt-1 text-sm text-red-600">{errors.deviceType.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="checkedAt" className="block text-sm font-medium text-gray-700">
          Checked At *
        </label>
        <input
          {...register('checkedAt', { 
            required: 'Check date is required',
            validate: (value) => {
              const date = new Date(value);
              if (isNaN(date.getTime())) {
                return 'Please enter a valid date';
              }
              return true;
            }
          })}
          type="date"
          id="checkedAt"
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
          disabled={isLoading || isSubmitting}
        />
        {errors.checkedAt && (
          <p className="mt-1 text-sm text-red-600">{errors.checkedAt.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="keywordId" className="block text-sm font-medium text-gray-700">
          Keyword *
        </label>
        <Controller
          name="keywordId"
          control={control}
          rules={{ required: 'Keyword is required' }}
          render={({ field }) => (
            <select
              {...field}
              id="keywordId"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              disabled={isLoading || isSubmitting}
            >
              <option value="">Select a keyword...</option>
              {keywords.map((keyword) => (
                <option key={keyword.id} value={keyword.id}>
                  {keyword.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.keywordId && (
          <p className="mt-1 text-sm text-red-600">{errors.keywordId.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading || isSubmitting}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading || isSubmitting}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting || isLoading ? (
            <>
              <svg
                className="w-4 h-4 mr-2 animate-spin"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Submitting...
            </>
          ) : (
            'Submit'
          )}
        </button>
      </div>
    </form>
  );
};

export default RankHistoryForm;