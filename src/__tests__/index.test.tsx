import { renderHook, waitFor } from "@testing-library/react-native"

jest.mock("react-native-nitro-modules", () => ({}))

jest.mock("@ozymandiasthegreat/supafetch", () => ({
  __esModule: true,
  default: jest.fn(),
  SupafetchError: jest.fn((message, code, cause = null) => ({
    name: "SupafetchError",
    message,
    code,
    cause,
  })),
}))

import useFetch from ".."
import supafetch, { SupafetchError } from "@ozymandiasthegreat/supafetch"

const mockSupafetch = jest.mocked(supafetch)
const MockSupafetchError = SupafetchError as jest.MockedClass<typeof SupafetchError>

describe("useFetch hook", () => {
  const mockUri = "https://api.example.com/data"
  const mockData = { type: "mock_response", data: "Hello, World!" }

  beforeEach(() => {
    mockSupafetch.mockClear()
  })

  it("should not attempt fetch when URI is null", async () => {
    const { result } = renderHook(() => useFetch<any>(null))
    const [response, loading, error] = result.current

    expect(loading).toBe(false)
    expect(response).toBeNull()
    expect(error).toBeNull()

    await waitFor(() => expect(mockSupafetch).not.toHaveBeenCalled())
  })

  it("should return initial state (null, true, null) when URI is present", async () => {
    mockSupafetch.mockResolvedValue(mockData)

    const { result } = renderHook(() => useFetch<typeof mockData>(mockUri))
    const [response, loading, error] = result.current

    expect(loading).toBe(true)
    expect(response).toBeNull()
    expect(error).toBeNull()

    await waitFor(() => {
      const [response, loading, error] = result.current

      expect(mockSupafetch).toHaveBeenCalledTimes(1)
      expect(loading).toBe(false)
    })
  })

  it("should successfully fetch data and update all states", async () => {
    mockSupafetch.mockResolvedValue(mockData)

    const { result } = renderHook(() => useFetch<typeof mockData>(mockUri))
    const [response, loading, error] = result.current

    expect(loading).toBe(true)
    expect(response).toBeNull()

    await waitFor(() => {
      const [response, loading, error] = result.current

      expect(loading).toBe(false)
      expect(response).toEqual(mockData)
      expect(error).toBeNull()
    })
  })

  it("should handle fetch errors correctly and update error state", async () => {
    const mockError = new MockSupafetchError("Too many requests", 429)
    mockSupafetch.mockRejectedValue(mockError)

    const { result } = renderHook(() => useFetch<typeof mockData>(mockUri))
    const [response, loading, error] = result.current

    expect(loading).toBe(true)

    await waitFor(() => {
      const [response, loading, error] = result.current

      expect(loading).toBe(false)
      expect(error).toBe(mockError)
      expect(response).toBeNull()
    })
  })
})
