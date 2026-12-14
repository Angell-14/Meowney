import { render } from 'preact';
import sprite from './art/sprite.svg?raw';
import './styles/tokens.css';
import './styles/app.css';
import { App } from './app/App';

document.getElementById('sprite')!.innerHTML = sprite;
render(<App />, document.getElementById('root')!);
