import type { Request, Response } from "express";
import type { ProductService } from "./product.service";

export class ProductController {
  constructor(private productService: ProductService) {}

  list = async (req: Request, res: Response) => {
    const result = await this.productService.list(req.query as any);
    res.json({ success: true, data: result });
  };

  getOne = async (req: Request, res: Response) => {
    const product = await this.productService.getById(String(req.params.id));
    res.json({ success: true, data: product });
  };

  create = async (req: Request, res: Response) => {
    const product = await this.productService.create(req.user!, req.body);
    res.status(201).json({ success: true, data: product });
  };

  update = async (req: Request, res: Response) => {
    const product = await this.productService.update(
      req.user!,
      String(req.params.id),
      req.body,
    );
    res.json({ success: true, data: product });
  };

  remove = async (req: Request, res: Response) => {
    await this.productService.remove(req.user!, String(req.params.id));
    res.json({ success: true, message: "Product removed" });
  };
}
