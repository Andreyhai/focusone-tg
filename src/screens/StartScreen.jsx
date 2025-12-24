import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import './StartScreen.scss';

const tg = typeof window !== "undefined" && window.Telegram?.WebApp ? window.Telegram.WebApp : null;

function StartScreen() {
	const [task, setTask] = useState("");
	const [time, setTime] = useState(null);
	const [secondsLeft, setSecondsLeft] = useState(null);
	const [isRunning, setIsRunning] = useState(false);

	useEffect(() => {
		console.clear();
		console.log(task, time, secondsLeft);
	}, [task, time, secondsLeft]);

	const startFocus = () => {
		if (!task || !time) {
			alert("Введите задачу и выберите время");
			return;
		}

		setSecondsLeft(time * 60);
		setIsRunning(true);

		if (tg) {
			tg.MainButton.setText("Фокус идёт 🔥");
			tg.MainButton.show();
		}
	};

	useEffect(() => {
		if (!isRunning || secondsLeft === null) return;

		const interval = setInterval(() => {
			setSecondsLeft((prev) => {
				if (prev === 1) {
					clearInterval(interval);
					setIsRunning(false);

					if (tg) {
						tg.MainButton.setText("Фокус завершён ✅");
						setTimeout(() => tg.MainButton.hide(), 2000);
					}

					alert(`Фокус завершён: ${task}`);
					return 0;
				}
				return prev - 1;
			});
		}, 1000);

		return () => clearInterval(interval);
	}, [isRunning, secondsLeft]);

	const formatTime = (sec) => {
		const m = Math.floor(sec / 60);
		const s = sec % 60;
		return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
	};

	return (
		<section className="start-screen">
			<h1>FocusOne</h1>

			{!isRunning ? (
				<>
					<input
						type="text"
						placeholder="Главная задача на сегодня"
						className="task-input"
						value={task}
						onChange={(e) => setTask(e.target.value)}
					/>

					<div className="buttons">
						{[1, 25, 50].map((t) => (
							<motion.button
								key={t}
								whileHover={{ scale: 1.1 }}
								whileTap={{ scale: 0.95 }}
								className={time === t ? "active" : ""}
								onClick={() => setTime(t)}
							>
								{t} мин
							</motion.button>
						))}
					</div>

					<motion.button
						className="start-btn"
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
						onClick={startFocus}
					>
						Начать фокус
					</motion.button>
				</>
			) : (
					<div className="timer-container">
						<div className="progress">
							<div
								className="progress-bar"
								style={{
									width: `${(secondsLeft / (time * 60)) * 100}%`,
								}}
							></div>
						</div>
						<h2 className="task-name">{task}</h2>
						<h3 className="time-left">{formatTime(secondsLeft)}</h3>
					</div>

				
			)}
		</section>
	);
}

export default StartScreen;
