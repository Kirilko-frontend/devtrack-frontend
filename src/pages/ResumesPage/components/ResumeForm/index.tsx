import { useState, type DragEvent, type FormEvent } from 'react';

import { FileText, Upload, X } from 'lucide-react';

import type { CreateResumeData, Resume, UpdateResumeData } from '@/types/resume';
import type { Vacancy } from '@/types/vacancy';

import { ActionButtons, FormField, Input, Select } from '@/shared/ui';
import { formatFileSize } from '@/shared/utils';

import styles from './styles.module.scss';

interface IProps {
  mode: 'upload' | 'edit';
  resume?: Resume;
  vacancies: Vacancy[];
  isSaving: boolean;
  isVacanciesUnavailable: boolean;
  error: string;
  onCancel: () => void;
  onSubmit: (data: CreateResumeData | UpdateResumeData) => void;
}

function ResumeForm({
  mode,
  resume,
  vacancies,
  isSaving,
  isVacanciesUnavailable,
  error,
  onCancel,
  onSubmit,
}: IProps) {
  const [name, setName] = useState(resume?.name ?? '');
  const [vacancyId, setVacancyId] = useState(
    resume?.vacancyId === null || resume?.vacancyId === undefined
      ? ''
      : String(resume.vacancyId),
  );
  const [file, setFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const vacancyOptions = [
    { value: '', label: 'No vacancy' },
    ...vacancies.map((vacancy) => ({
      value: String(vacancy.id),
      label: `${vacancy.title} — ${vacancy.company.name}`,
    })),
  ];

  const hasChanges =
    mode === 'upload' ||
    (resume !== undefined &&
      (name.trim() !== resume.name ||
        (vacancyId ? Number(vacancyId) : null) !== resume.vacancyId));
  const isSubmitDisabled =
    isSaving || !name.trim() || (mode === 'upload' && !file) || !hasChanges;

  const selectFile = (nextFile: File | null) => {
    setFile(nextFile);

    // Suggest a name from the file so the common case needs no typing.
    if (nextFile && !name.trim()) {
      setName(nextFile.name.replace(/\.[^.]+$/, ''));
    }
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragOver(false);

    selectFile(event.dataTransfer.files[0] ?? null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitDisabled) {
      return;
    }

    const trimmedName = name.trim();

    if (mode === 'upload' && file) {
      onSubmit({
        name: trimmedName,
        file,
        ...(vacancyId ? { vacancyId: Number(vacancyId) } : {}),
      });
      return;
    }

    onSubmit({
      name: trimmedName,
      vacancyId: vacancyId ? Number(vacancyId) : null,
    });
  };

  return (
    <form className={styles['resume-form']} onSubmit={handleSubmit} noValidate>
      {mode === 'upload' && (
        <FormField label="File" htmlFor="resume-file" isRequired>
          {file ? (
            <div className={styles['resume-form__file']}>
              <span className={styles['resume-form__file-icon']}>
                <FileText size={18} />
              </span>

              <span className={styles['resume-form__file-info']}>
                <span className={styles['resume-form__file-name']}>{file.name}</span>
                <span className={styles['resume-form__file-size']}>
                  {formatFileSize(file.size)}
                </span>
              </span>

              <button
                className={styles['resume-form__file-remove']}
                type="button"
                aria-label="Remove file"
                onClick={() => selectFile(null)}
                disabled={isSaving}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <label
              className={`${styles['resume-form__drop']} ${
                isDragOver ? styles['resume-form__drop--active'] : ''
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
            >
              <input
                id="resume-file"
                className={styles['resume-form__drop-input']}
                type="file"
                onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
              />

              <span className={styles['resume-form__drop-icon']}>
                <Upload size={18} />
              </span>

              <span className={styles['resume-form__drop-text']}>
                <strong>Click to choose</strong> or drop a file here
              </span>
            </label>
          )}
        </FormField>
      )}

      <FormField label="Resume name" htmlFor="resume-name" isRequired>
        <Input
          id="resume-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Frontend Developer"
          maxLength={120}
        />
      </FormField>

      <FormField
        label="Related vacancy"
        htmlFor="resume-vacancy"
        hint={isVacanciesUnavailable ? 'Vacancies could not be loaded.' : undefined}
      >
        <Select
          id="resume-vacancy"
          value={vacancyId}
          options={vacancyOptions}
          onChange={setVacancyId}
          placement="top"
          disabled={isVacanciesUnavailable}
          isFullWidth
        />
      </FormField>

      {error && (
        <p className={styles['resume-form__error']} role="alert">
          {error}
        </p>
      )}

      <ActionButtons
        onCancel={onCancel}
        isSubmitting={isSaving}
        isSubmitDisabled={isSubmitDisabled}
        submitText={mode === 'upload' ? 'Upload resume' : 'Save changes'}
        submittingText={mode === 'upload' ? 'Uploading...' : 'Saving changes...'}
      />
    </form>
  );
}

export default ResumeForm;
