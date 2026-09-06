<<<<<<< HEAD
=======
// useMutationWithIdempotency.ts
>>>>>>> 86f2b88 (reconfigure the client, tsupport the backend support for token and refresh token storage, implemeted idemppotency keys but mutations: retry are not set up till the backedn supports this feature, useMutation has being used to wrap all mutaitons. unit test have be ran and came out sucess: all public methos tested, retry and error ahndling tested as well)
import type { ApiError } from "@/lib/api";
import { useMutation, type UseMutationOptions, type UseMutationResult } from "@tanstack/react-query";
import { useRef } from "react";


// Wraps useMutation for calls that need a stable Idempotency-Key across
// apiClient's internal retries, without generating a fresh key on every
// physical retry attempt. Use for any mutation that creates or changes a
// clinical record and opts into `retry: true`.
// mutationFn receives the idempotencyKey as a second argument — pass it
// straight through to apiClient.post/put/patch's `options`.

function useMutationWithIdempotency<TData, TVariables, TError = ApiError>(
    options: Omit<UseMutationOptions<TData, TError, TVariables>, "mutationFn"> & {
        mutationFn: (variables: TVariables, idempotencyKey: string) => Promise<TData>;
    },
): UseMutationResult<TData, TError, TVariables> {
    // Ref, not state — generating a key must never trigger a re-render,
    // and the value needs to survive across retries without resetting.
    const idempotencyKeyRef = useRef<string | null>(null);

    const { mutationFn, ...restOptions } = options;

    return useMutation<TData, TError, TVariables>({
        ...restOptions,
        mutationFn: (variables: TVariables) => {
            // A fresh key is generated only at the START of a new logical
            // mutation call — i.e. when nothing is currently in flight.
            // React Query calls mutationFn once per .mutate() invocation
            // even when apiClient retries internally, so this naturally
            // fires once per user action, not once per HTTP attempt.
            if (!idempotencyKeyRef.current) {
                idempotencyKeyRef.current = crypto.randomUUID();
            }
            return mutationFn(variables, idempotencyKeyRef.current);
        },
        onSettled: (...args) => {
            // Whether this mutation succeeded or failed for good (all
            // apiClient retries exhausted), the logical action is over —
            // clear the key so the NEXT .mutate() call gets a fresh one.
            idempotencyKeyRef.current = null;
            restOptions.onSettled?.(...args);
        },
    });
}

export { useMutationWithIdempotency };