package pagination

import "testing"

func TestTotalPages(t *testing.T) {
	cases := []struct {
		total int64
		limit int
		want  int
	}{
		{total: 250, limit: 25, want: 10},
		{total: 251, limit: 25, want: 11},
		{total: 0, limit: 25, want: 0},
		{total: 10, limit: 0, want: 0},
	}

	for _, tc := range cases {
		if got := TotalPages(tc.total, tc.limit); got != tc.want {
			t.Errorf("TotalPages(%d, %d) = %d, want %d", tc.total, tc.limit, got, tc.want)
		}
	}
}
