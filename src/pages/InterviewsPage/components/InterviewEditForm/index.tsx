import { useState, type FormEvent } from 'react';

import type { Interview, InterviewType, UpdateInterviewData } from '@/types/interviews';

import { ActionButtons, FormField, Input, Select, Textarea } from '@/shared/ui';
import { interviewTypeLabels, interviewTypes } from '@/shared/constants/interviews';

import styles from './styles.module.scss';

interface IProps {
  interview: Interview;
  vacancies: { id: number; title: string }[];
  error: string;
  onCancel: () => void;
  onSubmit: (data: UpdateInterviewData) => Promise<void>;
}

const interviewTypeOptions = interviewTypes.map((type) => ({
  value: type,
  label: interviewTypeLabels[type],
}));

function toLocalDateTime(value: string) {
  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60_000;

  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function InterviewEditForm({ interview, vacancies, error, onCancel, onSubmit }: IProps) {
  const initialDate = toLocalDateTime(interview.date);
  const initialNotes = interview.notes ?? '';
  const [vacancyId, setVacancyId] = useState(String(interview.vacancyId));
  const [interviewType, setInterviewType] = useState<InterviewType>(interview.types);
  const [date, setDate] = useState(initialDate);
  const [notes, setNotes] = useState(initialNotes);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasChanges =
    vacancyId !== String(interview.vacancyId) ||
    interviewType !== interview.types ||
    date !== initialDate ||
    notes !== initialNotes;
  const isSubmitDisabled =
    !vacancyId ||
    !interviewType ||
    !date.trim() ||
    !Number.isFinite(new Date(date).getTime()) ||
    !hasChanges;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitDisabled || isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        date: new Date(date).toISOString(),
        notes: notes.trim(),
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
    <form className={styles['interview-edit-form']} onSubmit={handleSubmit} noValidate>
      <FormField label="Vacancy" htmlFor="edit-interview-vacancy" isRequired>
        <Select
          id="edit-interview-vacancy"
          value={vacancyId}
          options={vacancyOptions}
          onChange={setVacancyId}
          placeholder="Select vacancy"
          disabled={isSubmitting}
          isFullWidth
        />
      </FormField>

      <div className={styles['interview-edit-form__row']}>
        <FormField label="Interview type" htmlFor="edit-interview-type" isRequired>
          <Select
            id="edit-interview-type"
            value={interviewType}
            options={interviewTypeOptions}
            onChange={setInterviewType}
            placeholder="Select type"
            disabled={isSubmitting}
            isFullWidth
          />
        </FormField>

        <FormField label="Date &amp; time" htmlFor="edit-interview-date" isRequired>
          <Input
            id="edit-interview-date"
            type="datetime-local"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            disabled={isSubmitting}
          />
        </FormField>
      </div>

      <FormField label="Notes" htmlFor="edit-interview-notes">
        <Textarea
          id="edit-interview-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Preparation notes, contacts, links..."
          disabled={isSubmitting}
        />
      </FormField>

      {error && (
        <p className={styles['interview-edit-form__error']} role="alert">
          {error}
        </p>
      )}

      <ActionButtons
        onCancel={onCancel}
        isSubmitting={isSubmitting}
        isSubmitDisabled={isSubmitDisabled}
        submitText="Save Changes"
        submittingText="Saving Interview..."
      />
    </form>
  );
}

export default InterviewEditForm;
