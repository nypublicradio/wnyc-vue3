import { afterEach, describe, expect, it, vi } from 'vitest'

const axiosMock = vi.hoisted(() => vi.fn())
vi.mock('axios', () => ({ default: axiosMock }))
vi.mock('~/composables/useVImage', () => ({
    useVImage: () => ({ templatizePublisherImageUrl: (url: string) => url }),
}))

// @ts-expect-error test-only global
globalThis.useRuntimeConfig = () => ({ public: { PUBLISHER_BASE_API: 'https://publisher.test', BFF_URL: 'https://bff.test' } })
// @ts-expect-error test-only global
globalThis.defineEventHandler = (handler: unknown) => handler
// @ts-expect-error test-only global
globalThis.getQuery = (event: any) => event?.query || {}

const episode = (start: string, end: string) => ({ id: start, attributes: { start, end, parentTitle: 'Show', images: [] } })

describe('server/api/streams', () => {
    afterEach(() => {
        vi.useRealTimers()
    })

    it('drops a station whose schedule is out of date', async () => {
        vi.useFakeTimers({ now: new Date('2026-12-01T19:00:00Z'), toFake: ['Date'] })
        axiosMock.mockImplementation(async (url: string) => {
            if (url.startsWith('https://publisher.test')) {
                return { data: { results: [
                    { slug: 'wqxr', source_tags: ['new-wnyc-app'] },
                    { slug: 'wqxr-holiday-channel-on-wnyc', source_tags: ['new-wnyc-app'] },
                ] } }
            }
            if (url.includes('/api/schedule/wqxr?')) {
                return { data: [episode('2026-12-01T16:00:00Z', '2026-12-01T21:00:00Z')] }
            }
            // Holiday schedule ended yesterday; the route still returns its last episode
            return { data: [episode('2026-11-30T05:00:00Z', '2026-12-01T04:59:00Z')] }
        })

        const handler = (await import('../../server/api/streams')).default
        const streams = await handler({ query: {}, node: { res: { setHeader: vi.fn() } } } as any)

        expect(streams.map((stream: any) => stream.slug)).toEqual(['wqxr'])
    })

    it('orders stations by liveStationPreferencesMetadata, not by the Publisher list', async () => {
        // a later day than the test above, so its cached 'all' response has expired
        vi.useFakeTimers({ now: new Date('2026-12-02T19:00:00Z'), toFake: ['Date'] })
        axiosMock.mockImplementation(async (url: string) => {
            if (url.startsWith('https://publisher.test')) {
                return { data: { results: [
                    { slug: 'q2', source_tags: ['new-wnyc-app'] },
                    { slug: 'wqxr-holiday-channel-on-wnyc', source_tags: ['new-wnyc-app'] },
                    { slug: 'wqxr', source_tags: ['new-wnyc-app'] },
                    { slug: 'wnyc-fm939', source_tags: ['new-wnyc-app'] },
                ] } }
            }
            return { data: [episode('2026-12-02T16:00:00Z', '2026-12-02T21:00:00Z')] }
        })

        const handler = (await import('../../server/api/streams')).default
        const streams = await handler({ query: {}, node: { res: { setHeader: vi.fn() } } } as any)

        expect(streams.map((stream: any) => stream.slug)).toEqual(['wnyc-fm939', 'wqxr', 'wqxr-holiday-channel-on-wnyc', 'q2'])
    })
})
