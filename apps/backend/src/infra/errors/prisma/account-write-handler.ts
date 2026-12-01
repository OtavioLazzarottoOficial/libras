export async function handleAccountWrite(
  write: () => Promise<unknown>,
): Promise<'created' | 'duplicate'> {
  try {
    await write();
    return 'created';
  } catch (error) {
    const e = error as {
      code?: string;
      meta?: {
        target?: string[] | string;
        driverAdapterError?: {
          cause?: { constraint?: { index?: string; fields?: string[] } };
        };
      };
    };
    const target = e.meta?.target;
    const constraint = e.meta?.driverAdapterError?.cause?.constraint;
    if (
      e.code === 'P2002' &&
      (target === 'Account_email_key' ||
        (Array.isArray(target) &&
          target.length === 1 &&
          target[0] === 'email') ||
        constraint?.index === 'Account_email_key' ||
        (constraint?.fields?.length === 1 && constraint.fields[0] === 'email'))
    ) {
      return 'duplicate';
    }
    throw error;
  }
}
