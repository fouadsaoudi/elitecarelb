// Posts to the public API. Returns { data } on success or { errors } keyed by field; `form` holds anything general.
export async function post(path, body) {
    try {
        const response = await fetch(`/api/v1/${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(body),
        });
        const json = await response.json();
        if (response.ok) return { data: json.data };
        if (response.status === 422) return { errors: Object.fromEntries(Object.entries(json.errors).map(([key, [first]]) => [key.split('.')[0], first])) };
        if (response.status === 429) return { errors: { form: 'Too many tries in a short time. Wait a minute, then send it again.' } };
    } catch {
        // Network or parse failure: same advice as a server error.
    }
    return { errors: { form: 'This did not send. Check your connection and try again. Your details are still here.' } };
}
