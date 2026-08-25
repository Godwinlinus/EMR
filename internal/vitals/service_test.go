package vitals

import "testing"

func TestCalculateBMI(t *testing.T) {
	cases := []struct {
		name             string
		weightKg         float64
		heightCm         float64
		wantApproxWithin float64
		want             float64
	}{
		{name: "70kg at 175cm", weightKg: 70, heightCm: 175, want: 22.86, wantApproxWithin: 0.01},
		{name: "50kg at 160cm", weightKg: 50, heightCm: 160, want: 19.53, wantApproxWithin: 0.01},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got := calculateBMI(tc.weightKg, tc.heightCm)
			diff := got - tc.want
			if diff < 0 {
				diff = -diff
			}
			if diff > tc.wantApproxWithin {
				t.Errorf("calculateBMI(%v, %v) = %v, want ~%v", tc.weightKg, tc.heightCm, got, tc.want)
			}
		})
	}
}
