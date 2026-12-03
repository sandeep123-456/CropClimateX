import os
import hydra
import pandas as pd
import rootutils

rootutils.setup_root(__file__, indicator=".project-root", pythonpath=True)

@hydra.main(version_base="1.3", config_path="configs", config_name="main.yaml")
def main(cfg):
    import torch

    datamodule = hydra.utils.instantiate(cfg.data, _convert_="all")
    model = hydra.utils.instantiate(cfg.model, _convert_="all")
    trainer = hydra.utils.instantiate(cfg.trainer, _convert_="object")

    datamodule.setup("test")
    loader = datamodule.test_dataloader()

    results = trainer.predict(
        model=model,
        dataloaders=loader,
        ckpt_path=cfg.ckpt_path
    )

    rows = []
    for batch in results:
        preds = batch["preds"].detach().cpu().flatten().tolist()
        actual = batch["y"].detach().cpu().flatten().tolist()
        labels = batch["label"]

        for pred, target, label in zip(preds, actual, labels):
            rows.append({
                "geoid": label["geoid"],
                "year": label["time"],
                "actual_yield": target,
                "predicted_yield": pred,
                "absolute_error": abs(target - pred)
            })

    os.makedirs("outputs", exist_ok=True)
    output = "outputs/predictions.csv"
    pd.DataFrame(rows).to_csv(output, index=False)
    print(f"Saved {len(rows)} predictions to {output}")

if __name__ == "__main__":
    main()
