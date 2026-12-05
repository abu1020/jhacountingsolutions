import { z } from 'zod';
import { SERVICE_INTEREST_VALUES } from '../data/services';

/**
 * Every service or package the practice offers. Generated from the services
 * catalogue, so an advertised package or catalogue item is always a valid
 * value in the approved list the admin/CRM layer filters on.
 */
export const approvedServicesEnum = z.enum(
  SERVICE_INTEREST_VALUES as unknown as [string, ...string[]]
);

/** The four core practice areas the practice advertises. */
export const coreServicesEnum = z.enum([
  'GST Compliance Services',
  'Income Tax Return and Computation',
  'TDS/TCS Quarterly Returns',
  'Bookkeeping and Accounting'
]);

export type ApprovedServiceType = z.infer<typeof approvedServicesEnum>;

/** Field-level validation, retained for the login and client-profile forms. */
export function validateField(
  schema: z.ZodObject<any>,
  fieldName: string,
  value: unknown
): string | null {
  const shape = schema.shape;
  const fieldSchema = shape[fieldName] as z.ZodTypeAny | undefined;
  if (!fieldSchema) return null;

  const result = fieldSchema.safeParse(value);
  if (!result.success) {
    const issue = result.error.issues[0];
    return issue ? issue.message : 'Invalid field value';
  }
  return null;
}
