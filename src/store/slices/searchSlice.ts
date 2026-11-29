import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

const searchSlice = createSlice({
  name: 'search',
  initialState: { input: '' },
  reducers: {
    setSearchInput(state, action: PayloadAction<string>) {
      state.input = action.payload.slice(0, 100);
    },
  },
});

export const { setSearchInput } = searchSlice.actions;
export default searchSlice.reducer;
