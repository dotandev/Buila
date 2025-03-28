import cors from 'cors';
import express, { Request, Response, Application } from 'express';
import { competitionRouter } from './routes/competition.router';


const app: Application = express();

app.use(cors());
app.use(express.json());

app.get('/', async (req: Request, res: Response): Promise<void> => {
	res.send({ message: 'Buila Is UP!' });
});

app.get('/health', async (req: Request, res: Response): Promise<void> => {
	res.send({ status: 'OK' });
});

app.use('/competitions', competitionRouter);
let port = 5678;

app.use((req: Request, res: Response) => {
	res.status(404).send({ error: "The requested resource was not found" });
});

app.use((err: Error, req: Request, res: Response) => {
	console.error(err.stack);
	res.status(500).send({ error: 'Something went wrong!' });
});


app.listen(3000, () => console.log(`Buila Running At: http://localhost:${port}`));
