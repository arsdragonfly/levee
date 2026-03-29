import React, { render } from '@use-gpu/live';
import { App, LeveeReactRoot } from '@levee/shared';

render(
  <LeveeReactRoot
    style={{
      fontFamily: 'system-ui, sans-serif',
      padding: '2rem',
      maxWidth: '600px',
    }}
  >
    <App />
  </LeveeReactRoot>
);
