import type { Request, Response } from "express";
import type { OrderService } from "./order.service";

export class OrderController {
  constructor(private orders: OrderService) {}

  checkout = async (req: Request, res: Response) => {
    const order = await this.orders.checkout(req.user!.id, req.body);

    res.status(201).json({
      success: true,
      data: order,
    });
  };

  list = async (req: Request, res: Response) => {
    const orders = await this.orders.list(
      {
        id: req.user!.id,
        role: req.user!.role,
      },
      req.query.status as string | undefined,
    );

    res.json({
      success: true,
      data: orders,
    });
  };

  getOne = async (req: Request, res: Response) => {
    const order = await this.orders.getOrder(
      {
        id: req.user!.id,
        role: req.user!.role,
      },
      String(req.params.id),
    );

    res.json({
      success: true,
      data: order,
    });
  };

  cancel = async (req: Request, res: Response) => {
    const order = await this.orders.cancel(
      {
        id: req.user!.id,
        role: req.user!.role,
      },
      String(req.params.id),
    );

    res.json({
      success: true,
      data: order,
    });
  };

  deliver = async (req: Request, res: Response) => {
    const order = await this.orders.markDelivered(String(req.params.id));

    res.json({
      success: true,
      data: order,
    });
  };
}
