import { createSlice } from '@reduxjs/toolkit';

/** `hydrated` flips once saved preferences load, preventing fetches with default settings. */
const uiSlice = createSlice({
  name: 'ui',
  initialState: { hydrated: false },
  reducers: {},
});

export default uiSlice.reducer;
