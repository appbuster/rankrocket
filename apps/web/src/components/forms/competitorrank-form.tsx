import React from 'react';
import { useForm, Controller } from 'react-hook-form';

interface Competitor {
  id: string;
  name: string;
}

interface CompetitorRankFormData {
  id: string;
  keyword: string;
  rank?: number;
  url?: string;
  checkedAt: string;
  competitorId: string;
}

interface CompetitorRankFormProps {
  initialData?: Partial<CompetitorRankFormData>;
  competitors: Competitor[];
  onSubmit: (data: CompetitorRankFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const CompetitorRankForm: React.FC<CompetitorRankFormProps> = ({
  initialData,
  competitors,
  onSubmit,
  onCancel,
  isLoading = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<CompetitorRankFormData>({
    defaultValues: {
      id: initialData?.id || '',
      keyword: initialData?.keyword || '',
      rank: initialData?.rank || undefined,
      url: initialData?.url || '',
      checkedAt: initialData?.checkedAt || new Date().toISOString().split('T')[0],
      competitorId: initialData?.competitorId || ''
    }
  });

  const onFormSubmit = async (data: CompetitorRankFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div>
        <label htmlFor="id" className="block text-sm font-medium text-gray-700">
          ID *
        </label>
        <input
          id="id"
          type="text"
          {...register('id', { required: 'ID is required' })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.id && (
          <p className="mt-2 text-sm text-red-600">{errors.id.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="keyword" className="block text-sm font-medium text-gray-700">
          Keyword *
        </label>
        <input
          id="keyword"
          type="text"
          {...register('keyword', { required: 'Keyword is required' })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.keyword && (
          <p className="mt-2 text-sm text-red-600">{errors.keyword.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="rank" className="block text-sm font-medium text-gray-700">
          Rank
        </label>
        <input
          id="rank"
          type="number"
          min="1"
          {...register('rank', {
            valueAsNumber: true,
            min: { value: 1, message: 'Rank must be at least 1' }
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.rank && (
          <p className="mt-2 text-sm text-red-600">{errors.rank.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="url" className="block text-sm font-medium text-gray-700">
          URL
        </label>
        <input
          id="url"
          type="url"
          {...register('url', {
            pattern: {
              value: /^https?:\/\/.+/,
              message: 'Please enter a valid URL'
            }
          })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
          placeholder="https://example.com"
        />
        {errors.url && (
          <p className="mt-2 text-sm text-red-600">{errors.url.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="checkedAt" className="block text-sm font-medium text-gray-700">
          Checked At *
        </label>
        <input
          id="checkedAt"
          type="date"
          {...register('checkedAt', { required: 'Checked at date is required' })}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={isLoading}
        />
        {errors.checkedAt && (
          <p className="mt-2 text-sm text-red-600">{errors.checkedAt.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="competitorId" className="block text-sm font-medium text-gray-700">
          Competitor *
        </label>
        <Controller
          name="competitorId"
          control={control}
          rules={{ required: 'Competitor is required' }}
          render={({ field }) => (
            <select
              {...field}
              id="competitorId"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              disabled={isLoading}
            >
              <option value="">Select a competitor</option>
              {competitors.map((competitor) => (
                <option key={competitor.id} value={competitor.id}>
                  {competitor.name}
                </option>
              ))}
            </select>
          )}
        />
        {errors.competitorId && (
          <p className="mt-2 text-sm text-red-600">{errors.competitorId.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export default CompetitorRankForm;