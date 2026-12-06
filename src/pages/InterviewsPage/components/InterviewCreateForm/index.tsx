import { useState, type FormEvent } from 'react';

import type { CreateInterviewData, InterviewType } from '@/types/interviews';

import { ActionButtons, FormField, Input, Select, Textarea } from '@/shared/ui';
import { interviewTypeLabels, interviewTypes } from '@/shared/constants/interviews';

import styles from './styles.module.scss';

interface IProps {
  vacancies: { id: number; title: string }[];
  error: string;
  onCancel: () => void;
  onSubmit: (data: CreateInterviewData) => Promise<void>;
}

const interviewTypeOptions = interviewTypes.map((type) => ({
  value: type,
  label: interviewTypeLabels[type],
}));

function InterviewCreateForm({ vacancies, error, onCancel, onSubmit }: IProps) {
  const [vacancyId, setVacancyId] = useState('');
  const [interviewType, setInterviewType] = useState<InterviewType | ''>('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSubmitDisabled =
    !vacancyId || !interviewType || !date.trim() || !Number.isFinite(new Date(date).getTime());

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      isSubmitDisabled ||
      isSubmitting ||
      !vacancyId ||
      !interviewType ||
      !Number.isFinite(new Date(date).getTime())
    ) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        date: new Date(date).toISOString(),
        notes: notes.trim() || undefined,
        types: interviewType,
        vacancyId: Number(vacancyId),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const vacancyOptions = vacancies.map((vacancy) => ({
    value: String(vacancy.id),
    label: vacancy.title,
  }));

  return (
    <form className={styles['interview-create-form']} onSubmit={handleSubmit} noValidate>
      <FormField label="Vacancy" htmlFor="create-interview-vacancy" isRequired>
        <Select
          id="create-interview-vacancy"
          value={vacancyId}
          options={vacancyOptions}
          onChange={setVacancyId}
          placeholder="Select vacancy"
          disabled={isSubmitting}
          isFullWidth
        />
      </FormField>

      <div className={styles['interview-create-form__row']}>
        <FormField label="Interview type" htmlFor="create-interview-type" isRequired>
          <Select
            id="create-interview-type"
            value={interviewType}
            options={interviewTypeOptions}
            onChange={setInterviewType}
            placeholder="Select type"
            disabled={isSubmitting}
            isFullWidth
          />
        </FormField>

        <FormField label="Date &amp; time" htmlFor="create-interview-date" isRequired>
          <Input
            id="create-interview-date"
            type="datetime-local"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            disabled={isSubmitting}
          />
        </FormField>
      </div>

      <FormField label="Notes" htmlFor="create-interview-notes">
        <Textarea
          id="create-interview-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Preparation notes, contacts, links..."
          disabled={isSubmitting}
        />
      </FormField>

      {error && (
        <p className={styles['interview-create-form__error']} role="alert">
          {error}
        </p>
      )}

      <ActionButtons
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        isSubmitDisabled={isSubmitDisabled}
        submitText="Create Interview"
        submittingText="Creating Interview..."
      />
    </form>
  );
}

export default InterviewCreateForm;
